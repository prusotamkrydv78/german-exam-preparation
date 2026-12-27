using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace A2Api.Endpoints;

public static partial class Groups
{
    record Edit(string? Name, string? About, bool Open, int Goal, string? Level);
    record Join(string? Code, Guid? Id);
    record Who(Guid UserId);
    record Say(string? Body);
    record Q(string W, string[] O);
    record NewChallenge(string? Title, Q[]? Words);
    record Answers(string[]? Picks);
    record NewHomework(string? K, string? I, int? Due);

    const int MaxMembers = 60, MaxHomework = 30;
    [GeneratedRegex(@"^(p\|\d{1,3}-(grammar|write|speak)|l\|[a-z0-9\-]+(/[a-z0-9\-]+){1,2})$")] private static partial Regex GoodTask();
    [GeneratedRegex(@"^[\p{L}\p{N}_\-]{1,80}$")] private static partial Regex GoodId();
    static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    public static async Task<bool> Unread(Db db, Guid id)
    {
        var blocked = db.Blocks.Where(b => b.UserId == id).Select(b => b.OtherId);
        return await db.Members.AnyAsync(m => m.UserId == id && !m.Removed && db.Messages.Any(x => x.GroupId == m.GroupId && x.Id > m.ReadId && x.UserId != id && !x.Hidden && !blocked.Contains(x.UserId)));
    }

    /// <summary>The longest member takes over. An empty group is deleted.</summary>
    public static async Task NewOwner(Db db, Guid gid)
    {
        var next = await db.Members.Where(m => m.GroupId == gid && !m.Removed).OrderBy(m => m.Joined).Select(m => (Guid?)m.UserId).FirstOrDefaultAsync();
        if (next is { } id) { await db.Groups.Where(g => g.Id == gid).ExecuteUpdateAsync(x => x.SetProperty(g => g.OwnerId, id)); return; }
        await db.Results.Where(r => db.Challenges.Any(c => c.Id == r.ChallengeId && c.GroupId == gid)).ExecuteDeleteAsync();
        await db.Challenges.Where(c => c.GroupId == gid).ExecuteDeleteAsync();
        await db.Messages.Where(c => c.GroupId == gid).ExecuteDeleteAsync();
        await db.Homework.Where(c => c.GroupId == gid).ExecuteDeleteAsync();
        await db.Members.Where(c => c.GroupId == gid).ExecuteDeleteAsync();
        await db.Groups.Where(c => c.Id == gid).ExecuteDeleteAsync();
    }

    static async Task<Group> In(Db db, Guid gid, Guid uid)
    {
        var g = await db.Groups.AsNoTracking().FirstOrDefaultAsync(x => x.Id == gid && db.Members.Any(m => m.GroupId == gid && m.UserId == uid && !m.Removed));
        return g ?? throw new Fail(404, "You are not in this group");
    }
    static int CleanGoal(int n) => n is 200 or 500 or 1000 or 2000 or 5000 ? n : 500;

    public static void Map(RouteGroupBuilder api)
    {
        // An invited student sees the group's name before making an account.
        api.MapGet("invite/{code}", async (string code, Db db, Me me) =>
        {
            me.Limit("invite", 60, 600, byIp: true);
            var c = code.ToUpperInvariant();
            return await db.Groups.Where(g => g.Code == c).Select(g => new { g.Name, g.About, Members = db.Members.Count(m => m.GroupId == g.Id && !m.Removed) }).FirstOrDefaultAsync() ?? throw new Fail(404, "No group has this code");
        });
        api.MapGet("groups", async (string? level, Db db, Me me) =>
        {
            var u = await me.Need();
            var all = db.Groups.Select(g => new { g, n = db.Members.Count(m => m.GroupId == g.Id && !m.Removed) });
            var monday = Clock.Monday;
            var blocked = db.Blocks.Where(b => b.UserId == u.Id).Select(b => b.OtherId);
            var mine = await all.Where(x => db.Members.Any(m => m.GroupId == x.g.Id && m.UserId == u.Id && !m.Removed)).OrderBy(x => x.g.Name).Select(x => new
            {
                x.g.Id, x.g.Name, x.g.About, x.g.Goal, x.g.Level, Members = x.n,
                Week = db.Activity.Where(a => a.Day >= monday && db.Members.Any(m => m.GroupId == x.g.Id && !m.Removed && m.UserId == a.UserId)).Sum(a => (int?)a.Answers) ?? 0,
                Unread = db.Messages.Any(c => c.GroupId == x.g.Id && !c.Hidden && c.UserId != u.Id && !blocked.Contains(c.UserId) && c.Id > db.Members.Where(m => m.GroupId == x.g.Id && m.UserId == u.Id).Select(m => m.ReadId).First()),
            }).ToListAsync();
            var open = await all.Where(x => x.g.Open && x.n < MaxMembers && !db.Members.Any(m => m.GroupId == x.g.Id && m.UserId == u.Id)).OrderByDescending(x => x.g.Level == level).ThenByDescending(x => x.g.Level == "").ThenByDescending(x => x.n).Take(20).Select(x => new { x.g.Id, x.g.Name, x.g.About, x.g.Level, Members = x.n }).ToListAsync();
            return new { mine, open };
        });
        api.MapPost("groups", async (Edit d, Db db, Me me) =>
        {
            var u = await me.Need();
            me.Limit("group", 5, 86_400);
            await Room(db, u.Id);
            var g = new Group { Id = Guid.CreateVersion7(), Name = Text.Clean(d.Name, 50, "Name", 3), About = Text.Clean(d.About, 200, "Description", 0), Open = d.Open, Goal = CleanGoal(d.Goal), Level = Levels.Clean(d.Level), Code = Secret.Code(6), OwnerId = u.Id, Created = Clock.Now };
            db.Groups.Add(g);
            db.Members.Add(new Member { GroupId = g.Id, UserId = u.Id, Joined = Clock.Now });
            await db.SaveChangesAsync();
            return new { g.Id };
        });
        api.MapPost("groups/join", async (Join d, Db db, Me me) =>
        {
            var u = await me.Need();
            me.Limit("join", 30, 600);
            var code = (d.Code ?? "").Trim().ToUpperInvariant();
            var g = await db.Groups.AsNoTracking().FirstOrDefaultAsync(x => d.Id != null ? x.Id == d.Id && x.Open : x.Code == code) ?? throw new Fail(404, "No group has this code");
            var m = await db.Members.FirstOrDefaultAsync(x => x.GroupId == g.Id && x.UserId == u.Id);
            if (m?.Removed == true) throw new Fail(403, "The owner removed you from this group");
            if (m == null)
            {
                await Room(db, u.Id);
                if (await db.Members.CountAsync(x => x.GroupId == g.Id && !x.Removed) >= MaxMembers) throw new Fail(400, $"This group is full, {MaxMembers} students at most");
                db.Members.Add(new Member { GroupId = g.Id, UserId = u.Id, Joined = Clock.Now });
                await db.SaveChangesAsync();
            }
            return new { g.Id };
        });
        api.MapGet("groups/{id:guid}", async (Guid id, Db db, Me me) =>
        {
            var u = await me.Need();
            var g = await In(db, id, u.Id);
            var (monday, today, now) = (Clock.Monday, Clock.Today, Clock.Now);
            var members = await (from m in db.Members join x in db.Users on m.UserId equals x.Id where m.GroupId == id && !m.Removed orderby m.Joined select new { x.Id, x.Username, x.Name, x.Known, x.Stage, x.Seen }).ToListAsync();
            var acts = await db.Activity.Where(a => a.Day >= monday && a.Answers > 0 && db.Members.Any(m => m.GroupId == id && m.UserId == a.UserId && !m.Removed)).GroupBy(a => new { a.UserId, a.Day }).Select(x => new { x.Key.UserId, x.Key.Day, N = x.Sum(a => a.Answers) }).ToListAsync();
            var ch = await (from c in db.Challenges join x in db.Users on c.UserId equals x.Id where c.GroupId == id orderby c.Id descending
                select new { c.Id, c.Title, By = x.Name, c.Created, Done = db.Results.Count(r => r.ChallengeId == c.Id), Mine = db.Results.Where(r => r.ChallengeId == c.Id && r.UserId == u.Id).Select(r => (int?)r.Score).FirstOrDefault() }).Take(10).ToListAsync();
            var tasks = await db.Homework.AsNoTracking().Where(h => h.GroupId == id).OrderBy(h => h.Due ?? int.MaxValue).ThenBy(h => h.Id).ToListAsync();
            // only the owner learns who has done a task; the others see how many
            var done = await (from h in db.Homework join p in db.Progress on new { h.Kind, h.Item } equals new { p.Kind, p.Item } where h.GroupId == id && db.Members.Any(m => m.GroupId == id && m.UserId == p.UserId && !m.Removed) select new { h.Id, p.UserId }).ToListAsync();
            var isOwner = g.OwnerId == u.Id;
            return new
            {
                Homework = tasks.Select(h => new { h.Id, K = h.Kind, I = h.Item, h.Due, Mine = done.Any(x => x.Id == h.Id && x.UserId == u.Id), Done = done.Count(x => x.Id == h.Id && x.UserId != g.OwnerId), Who = isOwner ? done.Where(x => x.Id == h.Id && x.UserId != u.Id).Select(x => x.UserId).ToArray() : null }),
                g.Id, g.Name, g.About, g.Code, g.Open, g.Goal, g.Level, Owner = g.OwnerId == u.Id, g.OwnerId,
                Week = acts.Sum(a => a.N),
                Members = members.Select(m => new { m.Id, m.Username, m.Name, m.Known, m.Stage, Online = m.Seen > now - 300_000, Days = acts.Count(a => a.UserId == m.Id), Answers = acts.Where(a => a.UserId == m.Id).Sum(a => a.N) }),
                Challenges = ch,
            };
        });
        api.MapPost("groups/{id:guid}", async (Guid id, Edit d, Db db, Me me) =>
        {
            var u = await me.Need();
            if ((await In(db, id, u.Id)).OwnerId != u.Id) throw new Fail(403, "Only the owner can do this");
            var (name, about, goal, level) = (Text.Clean(d.Name, 50, "Name", 3), Text.Clean(d.About, 200, "Description", 0), CleanGoal(d.Goal), Levels.Clean(d.Level));
            await db.Groups.Where(g => g.Id == id).ExecuteUpdateAsync(x => x.SetProperty(g => g.Name, name).SetProperty(g => g.About, about).SetProperty(g => g.Open, d.Open).SetProperty(g => g.Goal, goal).SetProperty(g => g.Level, level));
            return new { ok = true };
        });
        api.MapPost("groups/{id:guid}/leave", async (Guid id, Db db, Me me) =>
        {
            var u = await me.Need();
            var g = await In(db, id, u.Id);
            await db.Members.Where(m => m.GroupId == id && m.UserId == u.Id).ExecuteDeleteAsync();
            if (g.OwnerId == u.Id) await NewOwner(db, id);
            return new { ok = true };
        });
        api.MapPost("groups/{id:guid}/remove", async (Guid id, Who d, Db db, Me me) =>
        {
            var u = await me.Need();
            if ((await In(db, id, u.Id)).OwnerId != u.Id || d.UserId == u.Id) throw new Fail(403, "Only the owner can do this");
            await db.Members.Where(m => m.GroupId == id && m.UserId == d.UserId).ExecuteUpdateAsync(x => x.SetProperty(m => m.Removed, true));
            return new { ok = true };
        });

        // ---- Homework ----
        api.MapPost("groups/{id:guid}/homework", async (Guid id, NewHomework d, Db db, Me me) =>
        {
            var u = await me.Need();
            if ((await In(db, id, u.Id)).OwnerId != u.Id) throw new Fail(403, "Only the owner can do this");
            me.Limit("homework", 60, 86_400);
            if (d.K == null || d.I is not { Length: <= 80 } || !GoodTask().IsMatch($"{d.K}|{d.I}")) throw new Fail(400, "Choose a task");
            if (d.Due is { } due && (due < Clock.Today - 1 || due > Clock.Today + 400)) throw new Fail(400, "Choose a day from today on");
            if (await db.Homework.CountAsync(h => h.GroupId == id) >= MaxHomework) throw new Fail(400, $"{MaxHomework} tasks at most. Remove an old one first");
            db.Homework.Add(new Homework { GroupId = id, Kind = d.K, Item = d.I, Due = d.Due, Created = Clock.Now });
            try { await db.SaveChangesAsync(); } catch (DbUpdateException) { throw new Fail(409, "The group has this task already"); }
            return new { ok = true };
        });
        api.MapPost("homework/{id:long}/delete", async (long id, Db db, Me me) =>
        {
            var u = await me.Need();
            var n = await db.Homework.Where(h => h.Id == id && db.Groups.Any(g => g.Id == h.GroupId && g.OwnerId == u.Id)).ExecuteDeleteAsync();
            return n > 0 ? new { ok = true } : throw new Fail(403, "Only the owner can do this");
        });

        // ---- Chat: the page asks for new messages every few seconds ----
        api.MapGet("groups/{id:guid}/messages", async (Guid id, long? after, long? before, Db db, Me me) =>
        {
            var u = await me.Need();
            await In(db, id, u.Id);
            var blocked = db.Blocks.Where(b => b.UserId == u.Id).Select(b => b.OtherId);
            var q = from m in db.Messages join x in db.Users on m.UserId equals x.Id where m.GroupId == id && !m.Hidden && !blocked.Contains(m.UserId) select new { m.Id, m.UserId, x.Name, m.Body, m.ChallengeId, m.Created };
            var list = after is { } a ? await q.Where(m => m.Id > a).OrderBy(m => m.Id).Take(100).ToListAsync()
                : (await q.Where(m => before == null || m.Id < before).OrderByDescending(m => m.Id).Take(50).ToListAsync()).OrderBy(m => m.Id).ToList();
            if (before == null && list.Count > 0) { var last = list[^1].Id; await db.Members.Where(m => m.GroupId == id && m.UserId == u.Id && m.ReadId < last).ExecuteUpdateAsync(x => x.SetProperty(m => m.ReadId, last)); }
            return new { messages = list };
        });
        api.MapPost("groups/{id:guid}/messages", async (Guid id, Say d, Db db, Me me) =>
        {
            var u = await me.Need();
            await In(db, id, u.Id);
            me.Limit("say", 20, 60);
            db.Messages.Add(new Message { GroupId = id, UserId = u.Id, Body = Text.Clean(d.Body, 1000, "Message"), Created = Clock.Now });
            await db.SaveChangesAsync();
            return new { ok = true };
        });
        api.MapPost("messages/{id:long}/delete", async (long id, Db db, Me me) =>
        {
            var u = await me.Need();
            var n = await db.Messages.Where(m => m.Id == id && (m.UserId == u.Id || db.Groups.Any(g => g.Id == m.GroupId && g.OwnerId == u.Id))).ExecuteUpdateAsync(x => x.SetProperty(m => m.Hidden, true).SetProperty(m => m.Deleted, true));
            return n > 0 ? new { ok = true } : throw new Fail(403, "You can only delete your own messages");
        });

        // ---- Challenges: everyone answers the same ten words, scored here ----
        api.MapPost("groups/{id:guid}/challenges", async (Guid id, NewChallenge d, Db db, Me me) =>
        {
            var u = await me.Need();
            await In(db, id, u.Id);
            me.Limit("challenge", 10, 86_400);
            var words = d.Words ?? [];
            if (words.Length is < 5 or > 10 || words.Any(q => q.W == null || q.O is not { Length: 4 } || !q.O.Contains(q.W) || q.O.Any(o => o == null || !GoodId().IsMatch(o)))) throw new Fail(400, "Bad challenge");
            var json = JsonSerializer.Serialize(words, Json);
            if (json.Length > 4000) throw new Fail(400, "Bad challenge");
            var c = new Challenge { GroupId = id, UserId = u.Id, Title = Text.Clean(d.Title, 80, "Title"), Words = json, Created = Clock.Now };
            db.Challenges.Add(c);
            await db.SaveChangesAsync();
            db.Messages.Add(new Message { GroupId = id, UserId = u.Id, Body = c.Title, ChallengeId = c.Id, Created = Clock.Now });
            await db.SaveChangesAsync();
            return new { c.Id };
        });
        api.MapGet("challenges/{id:long}", async (long id, Db db, Me me) =>
        {
            var u = await me.Need();
            var c = await db.Challenges.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id) ?? throw new Fail(404, "This challenge is gone");
            await In(db, c.GroupId, u.Id);
            var words = JsonSerializer.Deserialize<Q[]>(c.Words, Json)!;
            var results = await (from r in db.Results join x in db.Users on r.UserId equals x.Id where r.ChallengeId == id orderby r.Created select new { x.Id, x.Name, r.Score }).ToListAsync();
            return new { c.Id, c.GroupId, c.Title, words, done = results.Any(r => r.Id == u.Id), results };
        });
        api.MapPost("challenges/{id:long}", async (long id, Answers d, Db db, Me me) =>
        {
            var u = await me.Need();
            var c = await db.Challenges.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id) ?? throw new Fail(404, "This challenge is gone");
            await In(db, c.GroupId, u.Id);
            var words = JsonSerializer.Deserialize<Q[]>(c.Words, Json)!;
            if (d.Picks?.Length != words.Length) throw new Fail(400, "Answer every word first");
            if (await db.Results.AnyAsync(r => r.ChallengeId == id && r.UserId == u.Id)) throw new Fail(409, "You have already done this challenge");
            var score = words.Zip(d.Picks).Count(x => x.First.W == x.Second);
            db.Results.Add(new ChallengeResult { ChallengeId = id, UserId = u.Id, Score = score, Created = Clock.Now });
            try { await db.SaveChangesAsync(); } catch (DbUpdateException) { throw new Fail(409, "You have already done this challenge"); }
            return new { score };
        });
    }
    static async Task Room(Db db, Guid uid)
    {
        if (await db.Members.CountAsync(m => m.UserId == uid && !m.Removed) >= 10) throw new Fail(400, "You can be in 10 groups at most");
    }
}
