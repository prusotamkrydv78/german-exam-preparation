using Microsoft.EntityFrameworkCore;

namespace A2Api.Endpoints;

public static class Community
{
    record NewPost(string? Kind, string? Title, string? Body, int? Stage, string? Level);
    record NewReply(string? Body, string? Correction);
    record On(bool Yes);

    public static void Map(RouteGroupBuilder api)
    {
        api.MapGet("posts", async (string? kind, string? level, long? before, bool? mine, Db db, Me me) =>
        {
            var u = await me.Need();
            var blocked = db.Blocks.Where(b => b.UserId == u.Id).Select(b => b.OtherId);
            var q = from p in db.Posts join x in db.Users on p.UserId equals x.Id
                    where !p.Hidden && !blocked.Contains(p.UserId) && (kind == null || p.Kind == kind) && (level == null || p.Level == level || p.Level == "") && (before == null || p.Created < before) && (mine != true || p.UserId == u.Id)
                    orderby p.Created descending
                    select new { p.Id, p.Kind, p.Stage, p.Title, Body = p.Body.Substring(0, 160), p.Created, By = x.Name, Mine = p.UserId == u.Id, Replies = db.Replies.Count(r => r.PostId == p.Id && !r.Hidden) };
            return new { posts = await q.Take(20).ToListAsync() };
        });
        api.MapGet("posts/{id:guid}", async (Guid id, Db db, Me me) =>
        {
            var u = await me.Need();
            var blocked = db.Blocks.Where(b => b.UserId == u.Id).Select(b => b.OtherId);
            var post = await (from p in db.Posts join x in db.Users on p.UserId equals x.Id where p.Id == id && !p.Hidden select new { p.Id, p.Kind, p.Stage, p.Title, p.Body, p.Created, p.UserId, By = x.Name, Mine = p.UserId == u.Id }).FirstOrDefaultAsync() ?? throw new Fail(404, "This post is gone");
            var replies = await (from r in db.Replies join x in db.Users on r.UserId equals x.Id where r.PostId == id && !r.Hidden && !blocked.Contains(r.UserId) orderby r.Id
                select new { r.Id, r.Body, r.Correction, r.Created, r.UserId, By = x.Name, Mine = r.UserId == u.Id, Likes = db.Likes.Count(l => l.ReplyId == r.Id), Liked = db.Likes.Any(l => l.ReplyId == r.Id && l.UserId == u.Id) }).Take(200).ToListAsync();
            return new { post, replies };
        });
        api.MapPost("posts", async (NewPost d, Db db, Me me) =>
        {
            var u = await me.Need();
            if (d.Kind is not ("question" or "writing")) throw new Fail(400, "Bad request");
            var p = new Post { Id = Guid.CreateVersion7(), UserId = u.Id, Kind = d.Kind, Stage = d.Stage is { } n && Levels.IsStage(n) ? d.Stage : null, Level = Levels.Clean(d.Level), Title = Text.Clean(d.Title, 120, "Title", 3).Replace("\n", " "), Body = Text.Clean(d.Body, 3000, "Text", d.Kind == "writing" ? 10 : 0), Created = Clock.Now };
            me.Limit("post", 15, 86_400);
            db.Posts.Add(p);
            await db.SaveChangesAsync();
            return new { p.Id };
        });
        api.MapPost("posts/{id:guid}/replies", async (Guid id, NewReply d, Db db, Me me) =>
        {
            var u = await me.Need();
            var p = await db.Posts.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id && !x.Hidden) ?? throw new Fail(404, "This post is gone");
            if (await db.Blocks.AnyAsync(b => b.UserId == p.UserId && b.OtherId == u.Id)) throw new Fail(403, "You can't reply to this post");
            var fix = p.Kind == "writing" ? Text.Clean(d.Correction, 3000, "Correction", 0) : "";
            if (fix == p.Body) fix = "";
            var body = Text.Clean(d.Body, 2000, "Answer", fix == "" ? 1 : 0);
            me.Limit("reply", 60, 3600);
            db.Replies.Add(new Reply { PostId = id, UserId = u.Id, Body = body, Correction = fix == "" ? null : fix, Created = Clock.Now });
            await db.SaveChangesAsync();
            return new { ok = true };
        });
        api.MapPost("posts/{id:guid}/delete", async (Guid id, Db db, Me me) =>
        {
            var u = await me.Need();
            return await db.Posts.Where(p => p.Id == id && p.UserId == u.Id).ExecuteUpdateAsync(x => x.SetProperty(p => p.Hidden, true).SetProperty(p => p.Deleted, true)) > 0 ? new { ok = true } : throw new Fail(403, "You can only delete your own posts");
        });
        api.MapPost("replies/{id:long}/delete", async (long id, Db db, Me me) =>
        {
            var u = await me.Need();
            return await db.Replies.Where(p => p.Id == id && p.UserId == u.Id).ExecuteUpdateAsync(x => x.SetProperty(p => p.Hidden, true).SetProperty(p => p.Deleted, true)) > 0 ? new { ok = true } : throw new Fail(403, "You can only delete your own answers");
        });
        api.MapPost("replies/{id:long}/like", async (long id, On d, Db db, Me me) =>
        {
            var u = await me.Need();
            me.Limit("like", 100, 600);
            await db.Likes.Where(l => l.ReplyId == id && l.UserId == u.Id).ExecuteDeleteAsync();
            if (d.Yes)
            {
                if (!await db.Replies.AnyAsync(r => r.Id == id && !r.Hidden && r.UserId != u.Id)) throw new Fail(400, "This does not work on your own answer");
                db.Likes.Add(new Like { ReplyId = id, UserId = u.Id });
                try { await db.SaveChangesAsync(); } catch (DbUpdateException) { /* tapped twice */ }
            }
            return new { ok = true };
        });
    }
}
