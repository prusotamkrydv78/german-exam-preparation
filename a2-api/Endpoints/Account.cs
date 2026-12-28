using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;

namespace A2Api.Endpoints;

public static partial class Account
{
    record Signup(string? Username, string? Name, string? Password, bool Accept);
    record Login(string? Username, string? Password);
    record Recover(string? Username, string? Code, string? Password);
    record Change(string? Name, string? Old, string? Password);
    record Pass(string? Password);
    record CodeOnly(string? Code);

    [GeneratedRegex("^[a-z0-9_]{3,20}$")] private static partial Regex Good();

    static object View(User u) => new { u.Id, u.Username, u.Name, u.Moderator };
    static string CheckPassword(string? p, string username)
    {
        if (p is null || p.Length < 8) throw new Fail(400, "The password needs at least 8 characters");
        if (p.Length > 200) throw new Fail(400, "The password is too long");
        if (p.Contains(username, StringComparison.OrdinalIgnoreCase) || p.Distinct().Count() < 4 || new[] { "12345678", "123456789", "password", "password1", "qwertyui", "nepal123" }.Contains(p.ToLowerInvariant()))
            throw new Fail(400, "This password is too easy to guess");
        return p;
    }
    static string Norm(string? s) => (s ?? "").Trim().ToLowerInvariant();

    public static void Map(RouteGroupBuilder api)
    {
        api.MapPost("auth/signup", async (Signup d, Db db, Me me) =>
        {
            // a whole class may share one internet address
            me.Limit("signup", 60, 3600, byIp: true);
            var username = Norm(d.Username);
            if (!Good().IsMatch(username)) throw new Fail(400, "Username: 3 to 20 letters a–z, numbers or _");
            if (new[] { "admin", "moderator", "goethe", "support", "a2prep", "teacher" }.Contains(username)) throw new Fail(400, "This username is not allowed");
            var name = Text.Clean(d.Name, 40, "Name", 2).Replace("\n", " ");
            var pass = CheckPassword(d.Password, username);
            if (!d.Accept) throw new Fail(400, "Please accept the rules first");
            if (await db.Users.AnyAsync(u => u.Username == username)) throw new Fail(409, "This username is taken");
            var code = Secret.Code(16);
            var u = new User { Id = Guid.CreateVersion7(), Username = username, Name = name, Password = Secret.Hash(pass), Recovery = Secret.Hash(code), Created = Clock.Now, Seen = Clock.Now };
            db.Users.Add(u);
            try { await db.SaveChangesAsync(); }
            catch (DbUpdateException) { throw new Fail(409, "This username is taken"); }
            await me.Start(u);
            return new { me = View(u), recovery = code };
        });
        api.MapPost("auth/login", async (Login d, Db db, Me me) =>
        {
            var username = Norm(d.Username);
            var u = await db.Users.AsNoTracking().FirstOrDefaultAsync(x => x.Username == username);
            // Strangers can use up the limits of a username, but not the one of the student's own devices.
            if (u != null && me.KnownDevice(u)) me.LimitKey($"login:known:{u.Id}", 10, 900);
            else
            {
                me.LimitKey($"login:{username}:{me.Ip}", 10, 900);
                me.LimitKey($"login:{username}", 60, 3600);
            }
            if (!Secret.Check(u?.Password, d.Password ?? "")) throw new Fail(401, "Wrong username or password");
            if (u!.Banned) throw new Fail(403, "This account was closed by a moderator");
            await me.Start(u);
            return new { me = View(u) };
        });
        api.MapPost("auth/recover", async (Recover d, Db db, Me me) =>
        {
            var username = Norm(d.Username);
            var u = await db.Users.FirstOrDefaultAsync(x => x.Username == username);
            var given = new string((d.Code ?? "").ToUpperInvariant().Where(char.IsLetterOrDigit).ToArray());
            // Only wrong codes count. The right one always works, so nobody can shut a student out; 16 random letters can't be guessed.
            if (given.Length != 16 || !Secret.Check(u?.Recovery, given))
            {
                me.LimitKey($"recover:{username}", 10, 3600);
                throw new Fail(401, "Wrong username or recovery code");
            }
            if (u!.Banned) throw new Fail(403, "This account was closed by a moderator");
            u.Password = Secret.Hash(CheckPassword(d.Password, username));
            var code = Secret.Code(16);
            u.Recovery = Secret.Hash(code);
            await db.SaveChangesAsync();
            await db.Sessions.Where(s => s.UserId == u.Id).ExecuteDeleteAsync();
            await me.Start(u);
            return new { me = View(u), recovery = code };
        });
        api.MapPost("auth/logout", async (Me me) => { await me.End(); return new { ok = true }; });
        // answers per day, for the student's own profile
        api.MapGet("me/days", async (Db db, Me me) =>
        {
            var u = await me.Need();
            var from = Clock.Today - 200;
            return new { days = await db.Activity.Where(a => a.UserId == u.Id && a.Day > from).GroupBy(a => a.Day).Select(g => new { d = g.Key, n = g.Sum(a => a.Answers) }).ToListAsync() };
        });
        api.MapGet("me", async (Db db, Me me) =>
        {
            var u = await me.Find();
            return new { me = u == null ? null : View(u), unread = u != null && await Groups.Unread(db, u.Id) };
        });
        api.MapPost("me", async (Change d, Db db, Me me) =>
        {
            var id = (await me.Need()).Id;
            var u = await db.Users.FirstAsync(x => x.Id == id);
            if (d.Name != null) u.Name = Text.Clean(d.Name, 40, "Name", 2).Replace("\n", " ");
            if (d.Password != null)
            {
                me.Limit("password", 10, 900);
                if (!Secret.Check(u.Password, d.Old ?? "")) throw new Fail(400, "The old password is wrong");
                u.Password = Secret.Hash(CheckPassword(d.Password, u.Username));
            }
            await db.SaveChangesAsync();
            if (d.Password != null) { await db.Sessions.Where(s => s.UserId == u.Id).ExecuteDeleteAsync(); await me.Start(u); }
            return new { me = View(u) };
        });
        api.MapPost("me/moderator", async (CodeOnly d, Db db, Me me, IConfiguration cfg) =>
        {
            var u = await me.Need();
            me.Limit("moderator", 5, 3600);
            var want = cfg["ModeratorCode"] ?? "";
            if (want.Length < 12 || !Secret.Same(want, d.Code ?? "")) throw new Fail(400, "Wrong code");
            await db.Users.Where(x => x.Id == u.Id).ExecuteUpdateAsync(x => x.SetProperty(y => y.Moderator, true));
            u.Moderator = true;
            return new { me = View(u) };
        });
        api.MapPost("me/delete", async (Pass d, Db db, Me me) =>
        {
            var u = await me.Need();
            me.Limit("password", 10, 900);
            if (!Secret.Check(u.Password, d.Password ?? "")) throw new Fail(400, "Wrong password");
            await db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
            {
                await using var tx = await db.Database.BeginTransactionAsync();
                await Erase(db, u.Id);
                await tx.CommitAsync();
            });
            await me.End();
            return new { ok = true };
        });
    }

    static async Task Erase(Db db, Guid id)
    {
        await db.Sessions.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Progress.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Activity.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Blocks.Where(x => x.UserId == id || x.OtherId == id).ExecuteDeleteAsync();
        await db.Reports.Where(x => x.UserId == id).ExecuteUpdateAsync(x => x.SetProperty(r => r.UserId, (Guid?)null));
        await db.Likes.Where(l => l.UserId == id || db.Replies.Any(r => r.Id == l.ReplyId && (r.UserId == id || db.Posts.Any(p => p.Id == r.PostId && p.UserId == id)))).ExecuteDeleteAsync();
        await db.Replies.Where(r => r.UserId == id || db.Posts.Any(p => p.Id == r.PostId && p.UserId == id)).ExecuteDeleteAsync();
        await db.Posts.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Messages.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Results.Where(x => x.UserId == id || db.Challenges.Any(c => c.Id == x.ChallengeId && c.UserId == id)).ExecuteDeleteAsync();
        // other people's chat lines never point at a challenge, so only the owner's own lines did
        await db.Challenges.Where(x => x.UserId == id).ExecuteDeleteAsync();
        await db.Members.Where(x => x.UserId == id).ExecuteDeleteAsync();
        foreach (var g in await db.Groups.Where(x => x.OwnerId == id).Select(x => x.Id).ToListAsync()) await Groups.NewOwner(db, g);
        await db.Users.Where(x => x.Id == id).ExecuteDeleteAsync();
    }
}
