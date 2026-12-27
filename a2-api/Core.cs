using System.Collections.Concurrent;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace A2Api;

/// <summary>A problem the student can read. Everything else becomes a plain 500.</summary>
public class Fail(int status, string text) : Exception(text) { public int Status => status; }

public static class Clock
{
    public static long Now => DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    /// <summary>Day number in Nepal (UTC+5:45).</summary>
    public static int Today => (int)((Now + 20_700_000) / 86_400_000);
    public static int Monday => Today - (Today + 3) % 7;
}

/// <summary>Counts tries in memory. Enough for one server; a restart clears it.</summary>
public class Limits
{
    readonly ConcurrentDictionary<string, (int Count, long Until)> map = new();
    public void Hit(string key, int max, int seconds)
    {
        var now = Clock.Now;
        if (map.Count > 20_000) foreach (var old in map.Where(x => x.Value.Until < now)) map.TryRemove(old.Key, out _);
        var v = map.AddOrUpdate(key, (1, now + seconds * 1000L), (_, x) => x.Until < now ? (1, now + seconds * 1000L) : (x.Count + 1, x.Until));
        if (v.Count > max) throw new Fail(429, $"Too many tries. Please wait {Math.Max(1, (v.Until - now) / 60_000 + 1)} min.");
    }
}

public static class Secret
{
    static readonly PasswordHasher<User> hasher = new();
    static readonly User none = new();
    static readonly string dummy = hasher.HashPassword(none, "no such user");
    public static string Hash(string s) => hasher.HashPassword(none, s);
    /// <summary>Takes the same time when the user does not exist.</summary>
    public static bool Check(string? hash, string given) => hasher.VerifyHashedPassword(none, hash ?? dummy, given) != PasswordVerificationResult.Failed && hash != null;
    public static string Token() => Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    public static string Sha(string s) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(s)));
    // no 0/O, 1/I/L: people copy these by hand
    public static string Code(int n) => RandomNumberGenerator.GetString("ABCDEFGHJKMNPQRSTUVWXYZ23456789", n);
    /// <summary>Proves that a device has logged in to this account before. A new password makes it worthless.</summary>
    public static string DeviceMark(User u) => Convert.ToHexString(HMACSHA256.HashData(Encoding.UTF8.GetBytes(u.Password), Encoding.UTF8.GetBytes($"device:{u.Id}")));
    public static bool Same(string a, string b) => CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(Sha(a)), Encoding.UTF8.GetBytes(Sha(b)));
}

public static class Text
{
    public static string Clean(string? s, int max, string what, int min = 1)
    {
        var t = new string((s ?? "").Replace("\r\n", "\n").Where(c => c == '\n' || !char.IsControl(c)).ToArray()).Trim();
        if (t.Length < min) throw new Fail(400, min > 1 ? $"{what}: write at least {min} letters" : $"{what} is empty");
        if (t.Length > max) throw new Fail(400, $"{what} is too long, {max} letters at most");
        return t;
    }
}

/// <summary>Who is asking. One per request.</summary>
public class Me(Db db, IHttpContextAccessor http, Limits limits)
{
    public const string Cookie = "a2s", Device = "a2d";
    const long Life = 60L * 86_400_000, DeviceLife = 400L * 86_400_000;
    HttpContext Http => http.HttpContext!;
    public string Ip => Http.Connection.RemoteIpAddress?.ToString() ?? "?";
    User? user;
    bool asked;

    public async Task<User?> Find()
    {
        if (asked) return user;
        asked = true;
        if (Http.Request.Cookies[Cookie] is not { Length: 64 } token) return null;
        var hash = Secret.Sha(token);
        var now = Clock.Now;
        var found = await (from s in db.Sessions join u in db.Users on s.UserId equals u.Id where s.Hash == hash && s.Used > now - Life && !u.Banned select new { s.Used, u }).AsNoTracking().FirstOrDefaultAsync();
        if (found == null) return null;
        user = found.u;
        if (now - user.Seen > 60_000) await db.Users.Where(u => u.Id == user.Id).ExecuteUpdateAsync(x => x.SetProperty(u => u.Seen, now));
        if (now - found.Used > 86_400_000)
        {
            await db.Sessions.Where(s => s.Hash == hash).ExecuteUpdateAsync(x => x.SetProperty(s => s.Used, now));
            Set(Cookie, token, Life);
            Set(Device, Secret.DeviceMark(user), DeviceLife);
        }
        return user;
    }
    public async Task<User> Need() => await Find() ?? throw new Fail(401, "Please log in first");
    public async Task<User> NeedModerator() => await Need() is { Moderator: true } u ? u : throw new Fail(403, "Only for moderators");
    public void Limit(string what, int max, int seconds, bool byIp = false) => limits.Hit($"{what}:{(byIp ? Ip : user?.Id.ToString() ?? Ip)}", max, seconds);
    public void LimitKey(string key, int max, int seconds) => limits.Hit(key, max, seconds);

    /// <summary>Has this student logged in on this device before? The mark stays after logging out.</summary>
    public bool KnownDevice(User u) => Http.Request.Cookies[Device] is { Length: 64 } mark && Secret.Same(mark, Secret.DeviceMark(u));

    public async Task Start(User u)
    {
        var token = Secret.Token();
        db.Sessions.Add(new Session { Hash = Secret.Sha(token), UserId = u.Id, Used = Clock.Now });
        await db.SaveChangesAsync();
        await db.Sessions.Where(s => s.Used < Clock.Now - Life).ExecuteDeleteAsync();
        Set(Cookie, token, Life);
        Set(Device, Secret.DeviceMark(u), DeviceLife);
        (user, asked) = (u, true);
    }
    public async Task End()
    {
        if (Http.Request.Cookies[Cookie] is { } token) { var h = Secret.Sha(token); await db.Sessions.Where(s => s.Hash == h).ExecuteDeleteAsync(); }
        Http.Response.Cookies.Delete(Cookie);
    }
    // A proxy that is not trusted can still say that the student uses https. If that is untrue, only this one visitor's cookie is stricter.
    bool Https => Http.Request.IsHttps || Http.Request.Headers["X-Forwarded-Proto"].ToString().Contains("https", StringComparison.OrdinalIgnoreCase);
    void Set(string name, string value, long life) => Http.Response.Cookies.Append(name, value, new CookieOptions { HttpOnly = true, SameSite = SameSiteMode.Lax, Secure = Https, MaxAge = TimeSpan.FromMilliseconds(life), Path = "/" });
}
