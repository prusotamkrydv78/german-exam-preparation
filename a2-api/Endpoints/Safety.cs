using Microsoft.EntityFrameworkCore;

namespace A2Api.Endpoints;

public static class Safety
{
    record NewReport(string? Kind, string? Target, string? Reason, string? Note);
    record Blocking(Guid UserId, bool On);
    record Act(string? Action);

    public static void Map(RouteGroupBuilder api)
    {
        api.MapPost("reports", async (NewReport d, Db db, Me me) =>
        {
            var u = await me.Find();
            if (d.Kind is not ("post" or "reply" or "message" or "user" or "word")) throw new Fail(400, "Bad request");
            if (d.Kind != "word") await me.Need(); // a mistake in a word can be reported without an account
            me.Limit("report", 40, 3600);
            var target = Text.Clean(d.Target, 80, "Target");
            // only things this student can really see
            if (d.Kind == "message" && !(long.TryParse(target, out var mid) && await db.Messages.AnyAsync(m => m.Id == mid && db.Members.Any(x => x.GroupId == m.GroupId && x.UserId == u!.Id && !x.Removed)))) throw new Fail(404, "This message is gone");
            if (u != null && await db.Reports.AnyAsync(r => r.UserId == u.Id && r.Kind == d.Kind && r.Target == target && !r.Done && d.Kind != "word")) return new { ok = true };
            db.Reports.Add(new Report { UserId = u?.Id, Kind = d.Kind, Target = target, Reason = Text.Clean(d.Reason, 60, "Reason"), Note = Text.Clean(d.Note, 500, "Note", 0), Created = Clock.Now });
            await db.SaveChangesAsync();
            // three different students reported it: hide it until a moderator has looked
            if (d.Kind is "post" or "reply" or "message" && await db.Reports.CountAsync(r => r.Kind == d.Kind && r.Target == target && !r.Done) >= 3) await Hide(db, d.Kind, target, true);
            return new { ok = true };
        });
        api.MapPost("block", async (Blocking d, Db db, Me me) =>
        {
            var u = await me.Need();
            await db.Blocks.Where(b => b.UserId == u.Id && b.OtherId == d.UserId).ExecuteDeleteAsync();
            if (d.On && d.UserId != u.Id && await db.Users.AnyAsync(x => x.Id == d.UserId)) { db.Blocks.Add(new Block { UserId = u.Id, OtherId = d.UserId }); await db.SaveChangesAsync(); }
            return new { ok = true };
        });
        api.MapGet("block", async (Db db, Me me) =>
        {
            var u = await me.Need();
            return new { users = await (from b in db.Blocks join x in db.Users on b.OtherId equals x.Id where b.UserId == u.Id select new { x.Id, x.Name, x.Username }).ToListAsync() };
        });

        api.MapGet("admin", async (Db db, Me me) =>
        {
            await me.NeedModerator();
            var (now, monday) = (Clock.Now, Clock.Monday);
            var list = await db.Reports.AsNoTracking().Where(r => !r.Done).OrderBy(r => r.Kind == "word").ThenBy(r => r.Created).Take(100).ToListAsync();
            var reports = new List<object>();
            foreach (var r in list)
            {
                var (text, by) = await Look(db, r.Kind, r.Target);
                reports.Add(new { r.Id, r.Kind, r.Target, r.Reason, r.Note, r.Created, text, by });
            }
            return new { reports, users = await db.Users.CountAsync(), week = await db.Activity.Where(a => a.Day >= monday).Select(a => a.UserId).Distinct().CountAsync(), groups = await db.Groups.CountAsync(), posts = await db.Posts.CountAsync(p => !p.Hidden) };
        });
        api.MapPost("admin/{id:long}", async (long id, Act d, Db db, Me me) =>
        {
            var u = await me.NeedModerator();
            var r = await db.Reports.FirstOrDefaultAsync(x => x.Id == id) ?? throw new Fail(404, "This report is gone");
            if (d.Action == "keep")
            {
                // only undo the automatic hiding, never bring back what its author deleted
                if (await db.Reports.CountAsync(x => x.Kind == r.Kind && x.Target == r.Target && !x.Done) >= 3) await Hide(db, r.Kind, r.Target, false);
            }
            else if (d.Action is "hide" or "ban")
            {
                await Hide(db, r.Kind, r.Target, true);
                if (d.Action == "ban" && await Author(db, r.Kind, r.Target) is { } who)
                {
                    if (await db.Users.AnyAsync(x => x.Id == who && x.Moderator)) throw new Fail(400, "A moderator can't be closed out here");
                    await db.Users.Where(x => x.Id == who).ExecuteUpdateAsync(x => x.SetProperty(y => y.Banned, true));
                    await db.Sessions.Where(s => s.UserId == who).ExecuteDeleteAsync();
                }
            }
            else if (d.Action != "done") throw new Fail(400, "Bad request");
            await db.Reports.Where(x => x.Kind == r.Kind && x.Target == r.Target && (x.Id == r.Id || r.Kind != "word")).ExecuteUpdateAsync(x => x.SetProperty(y => y.Done, true));
            return new { ok = true };
        });
    }

    /// <summary>on = false shows it again, except when it was deleted.</summary>
    static async Task Hide(Db db, string kind, string target, bool on)
    {
        if (kind == "post" && Guid.TryParse(target, out var p)) await db.Posts.Where(x => x.Id == p && (on || !x.Deleted)).ExecuteUpdateAsync(x => x.SetProperty(y => y.Hidden, on));
        if (long.TryParse(target, out var n))
        {
            if (kind == "reply") await db.Replies.Where(x => x.Id == n && (on || !x.Deleted)).ExecuteUpdateAsync(x => x.SetProperty(y => y.Hidden, on));
            if (kind == "message") await db.Messages.Where(x => x.Id == n && (on || !x.Deleted)).ExecuteUpdateAsync(x => x.SetProperty(y => y.Hidden, on));
        }
    }
    static async Task<Guid?> Author(Db db, string kind, string target)
    {
        _ = Guid.TryParse(target, out var g);
        _ = long.TryParse(target, out var n);
        return kind switch
        {
            "post" => await db.Posts.Where(x => x.Id == g).Select(x => (Guid?)x.UserId).FirstOrDefaultAsync(),
            "reply" => await db.Replies.Where(x => x.Id == n).Select(x => (Guid?)x.UserId).FirstOrDefaultAsync(),
            "message" => await db.Messages.Where(x => x.Id == n).Select(x => (Guid?)x.UserId).FirstOrDefaultAsync(),
            "user" => g,
            _ => null,
        };
    }
    static async Task<(string text, string by)> Look(Db db, string kind, string target)
    {
        _ = Guid.TryParse(target, out var g);
        _ = long.TryParse(target, out var n);
        var text = kind switch
        {
            "post" => await db.Posts.Where(x => x.Id == g).Select(x => x.Title + "\n" + x.Body).FirstOrDefaultAsync(),
            "reply" => await db.Replies.Where(x => x.Id == n).Select(x => x.Body + "\n" + x.Correction).FirstOrDefaultAsync(),
            "message" => await db.Messages.Where(x => x.Id == n).Select(x => x.Body).FirstOrDefaultAsync(),
            _ => "",
        };
        var by = await Author(db, kind, target);
        var name = by == null ? "" : await db.Users.Where(x => x.Id == by).Select(x => x.Name + " (" + x.Username + ")").FirstOrDefaultAsync();
        return ((text ?? "").Trim(), name ?? "");
    }
}
