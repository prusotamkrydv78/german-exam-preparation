using Microsoft.EntityFrameworkCore;

namespace A2Api;

// All times are UTC milliseconds, the same unit the browser uses.
public class User
{
    public Guid Id { get; set; }
    public string Username { get; set; } = "";
    public string Name { get; set; } = "";
    public string Password { get; set; } = "";
    public string Recovery { get; set; } = "";
    public bool Moderator { get; set; }
    public bool Banned { get; set; }
    public int Met { get; set; }
    public int Known { get; set; }
    public int Stage { get; set; }
    public long Created { get; set; }
    public long Seen { get; set; }
}
public class Session { public string Hash { get; set; } = ""; public Guid UserId { get; set; } public long Used { get; set; } }
/// <summary>One learned thing. Kind: v word, m marks, l reading score, p finished step, s setting, d writing draft.</summary>
public class Progress
{
    public Guid UserId { get; set; }
    public string Kind { get; set; } = "";
    public string Item { get; set; } = "";
    public string Data { get; set; } = "";
    public long T { get; set; }
    public long Saved { get; set; }
}
public class Activity { public Guid UserId { get; set; } public int Day { get; set; } public string Device { get; set; } = ""; public int Answers { get; set; } }
public class Group
{
    public Guid Id { get; set; }
    public string Name { get; set; } = "";
    public string About { get; set; } = "";
    public string Code { get; set; } = "";
    public string Level { get; set; } = ""; // a1, a2 or "" for all
    public bool Open { get; set; }
    public int Goal { get; set; }
    public Guid OwnerId { get; set; }
    public long Created { get; set; }
}
public class Member { public Guid GroupId { get; set; } public Guid UserId { get; set; } public bool Removed { get; set; } public long Joined { get; set; } public long ReadId { get; set; } }
public class Message
{
    public long Id { get; set; }
    public Guid GroupId { get; set; }
    public Guid UserId { get; set; }
    public string Body { get; set; } = "";
    public long? ChallengeId { get; set; }
    public long Created { get; set; }
    public bool Hidden { get; set; }
    public bool Deleted { get; set; } // by its author or the group owner: stays hidden for good
}
public class Challenge
{
    public long Id { get; set; }
    public Guid GroupId { get; set; }
    public Guid UserId { get; set; }
    public string Title { get; set; } = "";
    public string Words { get; set; } = ""; // [{w, o:[…]}]
    public long Created { get; set; }
}
/// <summary>A task the group's owner sets: a finished step (p) or a reading or listening set (l). Done is read from Progress.</summary>
public class Homework { public long Id { get; set; } public Guid GroupId { get; set; } public string Kind { get; set; } = ""; public string Item { get; set; } = ""; public int? Due { get; set; } public long Created { get; set; } }
public class ChallengeResult { public long ChallengeId { get; set; } public Guid UserId { get; set; } public int Score { get; set; } public long Created { get; set; } }
public class Post
{
    public Guid Id { get; set; }
    public Guid UserId { get; set; }
    public string Kind { get; set; } = ""; // question or writing
    public int? Stage { get; set; }
    public string Level { get; set; } = ""; // as in Group
    public string Title { get; set; } = "";
    public string Body { get; set; } = "";
    public long Created { get; set; }
    public bool Hidden { get; set; }
    public bool Deleted { get; set; }
}
public class Reply
{
    public long Id { get; set; }
    public Guid PostId { get; set; }
    public Guid UserId { get; set; }
    public string Body { get; set; } = "";
    public string? Correction { get; set; }
    public long Created { get; set; }
    public bool Hidden { get; set; }
    public bool Deleted { get; set; }
}
public class Like { public long ReplyId { get; set; } public Guid UserId { get; set; } }
public class Block { public Guid UserId { get; set; } public Guid OtherId { get; set; } }
public class Report
{
    public long Id { get; set; }
    public Guid? UserId { get; set; }
    public string Kind { get; set; } = ""; // post, reply, message, user, word
    public string Target { get; set; } = "";
    public string Reason { get; set; } = "";
    public string Note { get; set; } = "";
    public long Created { get; set; }
    public bool Done { get; set; }
}

public class Db(DbContextOptions<Db> o) : DbContext(o)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Session> Sessions => Set<Session>();
    public DbSet<Progress> Progress => Set<Progress>();
    public DbSet<Activity> Activity => Set<Activity>();
    public DbSet<Group> Groups => Set<Group>();
    public DbSet<Member> Members => Set<Member>();
    public DbSet<Message> Messages => Set<Message>();
    public DbSet<Challenge> Challenges => Set<Challenge>();
    public DbSet<Homework> Homework => Set<Homework>();
    public DbSet<ChallengeResult> Results => Set<ChallengeResult>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<Reply> Replies => Set<Reply>();
    public DbSet<Like> Likes => Set<Like>();
    public DbSet<Block> Blocks => Set<Block>();
    public DbSet<Report> Reports => Set<Report>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>(e => { e.HasIndex(x => x.Username).IsUnique(); e.Property(x => x.Username).HasMaxLength(20); e.Property(x => x.Name).HasMaxLength(40); e.Property(x => x.Password).HasMaxLength(200); e.Property(x => x.Recovery).HasMaxLength(200); });
        b.Entity<Session>(e => { e.HasKey(x => x.Hash); e.Property(x => x.Hash).HasMaxLength(64); Owned<Session>(e, x => x.UserId); });
        b.Entity<Progress>(e =>
        {
            e.HasKey(x => new { x.UserId, x.Kind, x.Item });
            e.Property(x => x.Kind).HasMaxLength(1);
            // ä and a must stay two different words
            e.Property(x => x.Item).HasMaxLength(80).UseCollation("Latin1_General_100_BIN2");
            e.HasIndex(x => new { x.UserId, x.Saved });
            e.HasOne<User>().WithMany().HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.NoAction);
        });
        b.Entity<Activity>(e => { e.HasKey(x => new { x.UserId, x.Day, x.Device }); e.Property(x => x.Device).HasMaxLength(20); Owned<Activity>(e, x => x.UserId); });
        b.Entity<Group>(e => { e.HasIndex(x => x.Code).IsUnique(); e.Property(x => x.Code).HasMaxLength(8); e.Property(x => x.Level).HasMaxLength(4); e.Property(x => x.Name).HasMaxLength(50); e.Property(x => x.About).HasMaxLength(200); Owned<Group>(e, x => x.OwnerId); });
        b.Entity<Member>(e => { e.HasKey(x => new { x.GroupId, x.UserId }); Owned<Member>(e, x => x.UserId); InGroup<Member>(e, x => x.GroupId); });
        b.Entity<Message>(e => { e.HasIndex(x => new { x.GroupId, x.Id }); e.Property(x => x.Body).HasMaxLength(1000); Owned<Message>(e, x => x.UserId); InGroup<Message>(e, x => x.GroupId); });
        b.Entity<Challenge>(e => { e.Property(x => x.Title).HasMaxLength(80); e.Property(x => x.Words).HasMaxLength(4000); Owned<Challenge>(e, x => x.UserId); InGroup<Challenge>(e, x => x.GroupId); });
        b.Entity<ChallengeResult>(e => { e.HasKey(x => new { x.ChallengeId, x.UserId }); Owned<ChallengeResult>(e, x => x.UserId); e.HasOne<Challenge>().WithMany().HasForeignKey(x => x.ChallengeId).OnDelete(DeleteBehavior.NoAction); });
        b.Entity<Post>(e => { e.HasIndex(x => new { x.Kind, x.Created }); e.Property(x => x.Kind).HasMaxLength(10); e.Property(x => x.Level).HasMaxLength(4); e.Property(x => x.Title).HasMaxLength(120); e.Property(x => x.Body).HasMaxLength(3000); Owned<Post>(e, x => x.UserId); });
        b.Entity<Reply>(e => { e.HasIndex(x => x.PostId); e.Property(x => x.Body).HasMaxLength(2000); e.Property(x => x.Correction).HasMaxLength(3000); Owned<Reply>(e, x => x.UserId); e.HasOne<Post>().WithMany().HasForeignKey(x => x.PostId).OnDelete(DeleteBehavior.NoAction); });
        b.Entity<Like>(e => { e.HasKey(x => new { x.ReplyId, x.UserId }); Owned<Like>(e, x => x.UserId); e.HasOne<Reply>().WithMany().HasForeignKey(x => x.ReplyId).OnDelete(DeleteBehavior.NoAction); });
        b.Entity<Homework>(e =>
        {
            e.HasIndex(x => new { x.GroupId, x.Kind, x.Item }).IsUnique();
            e.Property(x => x.Kind).HasMaxLength(1);
            e.Property(x => x.Item).HasMaxLength(80).UseCollation("Latin1_General_100_BIN2"); // as in Progress
            InGroup<Homework>(e, x => x.GroupId);
        });
        b.Entity<Block>(e => { e.HasKey(x => new { x.UserId, x.OtherId }); Owned<Block>(e, x => x.UserId); });
        b.Entity<Report>(e => { e.HasIndex(x => new { x.Done, x.Created }); e.Property(x => x.Kind).HasMaxLength(10); e.Property(x => x.Target).HasMaxLength(80); e.Property(x => x.Reason).HasMaxLength(60); e.Property(x => x.Note).HasMaxLength(500); });
    }
    // SQL Server allows only one cascade path to a table, so rows are deleted in order in Social.Erase.
    static void Owned<T>(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<T> e, System.Linq.Expressions.Expression<Func<T, object?>> key) where T : class =>
        e.HasOne<User>().WithMany().HasForeignKey(key).OnDelete(DeleteBehavior.NoAction);
    static void InGroup<T>(Microsoft.EntityFrameworkCore.Metadata.Builders.EntityTypeBuilder<T> e, System.Linq.Expressions.Expression<Func<T, object?>> key) where T : class =>
        e.HasOne<Group>().WithMany().HasForeignKey(key).OnDelete(DeleteBehavior.NoAction);
}
