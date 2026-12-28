using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace A2Api.Endpoints;

/// <summary>
/// The phone keeps a full copy and works offline. Here both copies are merged item by item:
/// the newer answer wins, and for reading scores the better one.
/// </summary>
public static partial class Sync
{
    record Row(string K, string I, JsonElement D, long T);
    record Day(int D, int N);
    record Body(long Since, string? Device, Row[]? Items, Day[]? Days, int Met, int Known, int Stage);
    const int MaxRows = 6000;

    [GeneratedRegex(@"^[\p{L}\p{N}_./\-]{1,80}$")] private static partial Regex GoodItem();
    [GeneratedRegex("^[A-Za-z0-9]{1,20}$")] private static partial Regex GoodDevice();
    [GeneratedRegex(@"^\d{4}-\d{2}-\d{2}$")] private static partial Regex GoodDate();

    [GeneratedRegex(@"\A1?2?3?4?5?6?7?\z")] private static partial Regex GoodDays();

    static double? Num(JsonElement e, string k) => e.ValueKind == JsonValueKind.Object && e.TryGetProperty(k, out var v) && v.ValueKind == JsonValueKind.Number && v.TryGetDouble(out var n) && Math.Abs(n) < 1e9 ? n : null;

    /// <summary>Only known fields with sensible values are stored.</summary>
    static string? Clean(string kind, string item, JsonElement d)
    {
        var o = new Dictionary<string, object>();
        switch (kind)
        {
            case "v":
                if (Num(d, "box") is not (>= 1 and <= 6) || Num(d, "due") is null) return null;
                foreach (var k in new[] { "box", "due", "days", "on", "met" }) if (Num(d, k) is { } n) o[k] = (long)n;
                break;
            case "m":
                foreach (var k in new[] { "w", "a", "f", "m" }) if (Num(d, k) is { } n) o[k] = (long)n;
                if (d.ValueKind == JsonValueKind.Object && d.TryGetProperty("h", out var h) && h.ValueKind == JsonValueKind.String) o["h"] = h.GetString()![..Math.Min(200, h.GetString()!.Length)];
                break;
            case "l":
                if (d.ValueKind != JsonValueKind.Number || !d.TryGetInt32(out var best) || best is < 0 or > 100) return null;
                return best.ToString();
            case "p":
                return "1";
            case "s":
                var s = d.ValueKind == JsonValueKind.String ? d.GetString()! : "";
                var ok = item switch { "exam-date" => GoodDate().IsMatch(s), "pace" => s is "5" or "10" or "15" or "20" or "25" or "30", "lang" => s is "both" or "ne" or "en", "level" => Levels.IsLevel(s),
                    "goal" => s is "work" or "study" or "family" or "exam" or "fun", "minutes" => s is "5" or "10" or "20", "days" => s.Length > 0 && GoodDays().IsMatch(s), _ => false };
                return ok ? JsonSerializer.Serialize(s) : null;
            case "d":
                if (!int.TryParse(item, out var stage) || !Levels.IsStage(stage) || d.ValueKind != JsonValueKind.String) return null;
                try { return d.GetString() is { Length: <= 3000 } text ? JsonSerializer.Serialize(text) : null; }
                catch (InvalidOperationException) { return null; } // half an emoji is not valid text
            default: return null;
        }
        var json = JsonSerializer.Serialize(o);
        return json.Length <= 600 ? json : null;
    }

    public static void Map(RouteGroupBuilder api) => api.MapPost("sync", async (Body b, Db db, Me me) =>
    {
        var u = await me.Need();
        me.Limit("sync", 120, 600);
        // two devices may send the same new word at the same moment
        for (var tries = 0; ; tries++)
        {
            try { await Save(b, db, u); break; }
            catch (DbUpdateException) when (tries < 2) { db.ChangeTracker.Clear(); }
        }
        var now = Clock.Now;
        var rows = await db.Progress.AsNoTracking().Where(p => p.UserId == u.Id && p.Saved > b.Since - 60_000).Select(p => new { p.Kind, p.Item, p.Data, p.T }).ToListAsync();
        return new
        {
            now,
            items = rows.Select(r => new { k = r.Kind, i = r.Item, d = JsonDocument.Parse(r.Data).RootElement, t = r.T }),
            unread = await Groups.Unread(db, u.Id),
        };
    });

    static async Task Save(Body b, Db db, User u)
    {
        var now = Clock.Now;
        var items = (b.Items ?? []).Where(r => r.K is { Length: 1 } && r.I != null && GoodItem().IsMatch(r.I)).GroupBy(r => (r.K, r.I)).Select(g => g.MaxBy(r => r.T)!).ToList();
        if (items.Count > MaxRows) throw new Fail(413, "Too much data at once");
        if (items.Count > 0)
        {
            var q = db.Progress.Where(p => p.UserId == u.Id);
            var ids = items.Select(i => i.I).Distinct().ToList();
            var have = (ids.Count <= 300 ? await q.Where(p => ids.Contains(p.Item)).ToListAsync() : await q.ToListAsync()).ToDictionary(p => (p.Kind, p.Item));
            var room = MaxRows - await q.CountAsync();
            foreach (var r in items)
            {
                if (Clean(r.K, r.I, r.D) is not { } data) continue;
                var t = Math.Clamp(r.T, 1, now + 60_000); // a phone with a wrong clock must not win forever
                if (!have.TryGetValue((r.K, r.I), out var old))
                {
                    if (room-- > 0) db.Progress.Add(new Progress { UserId = u.Id, Kind = r.K, Item = r.I, Data = data, T = t, Saved = now });
                }
                else if (r.K == "l" ? int.Parse(data) > int.Parse(old.Data) : r.K != "p" && t > old.T)
                    (old.Data, old.T, old.Saved) = (data, t, now);
            }
        }
        if (b.Device != null && GoodDevice().IsMatch(b.Device))
        {
            var today = Clock.Today;
            var days = (b.Days ?? []).Where(d => d.D >= today - 8 && d.D <= today + 1 && d.N > 0).GroupBy(d => d.D).ToDictionary(g => g.Key, g => Math.Min(5000, g.Max(d => d.N)));
            var nums = days.Keys.ToList();
            var have = await db.Activity.Where(a => a.UserId == u.Id && a.Device == b.Device && nums.Contains(a.Day)).ToDictionaryAsync(a => a.Day);
            foreach (var (day, n) in days)
                if (have.TryGetValue(day, out var a)) a.Answers = Math.Max(a.Answers, n);
                else db.Activity.Add(new Activity { UserId = u.Id, Day = day, Device = b.Device, Answers = n });
        }
        await db.SaveChangesAsync();
        var (met, known, stage) = (Math.Clamp(b.Met, 0, 9999), Math.Clamp(b.Known, 0, 9999), Levels.IsStage(b.Stage) ? b.Stage : 0);
        if ((u.Met, u.Known, u.Stage) != (met, known, stage))
            await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(x => x.SetProperty(y => y.Met, met).SetProperty(y => y.Known, known).SetProperty(y => y.Stage, stage));
    }
}
