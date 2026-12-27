using A2Api;
using A2Api.Endpoints;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;

var b = WebApplication.CreateBuilder(args);
b.Configuration.AddJsonFile("appsettings.Local.json", optional: true).AddEnvironmentVariables();
b.WebHost.ConfigureKestrel(k => k.Limits.MaxRequestBodySize = 2_000_000);
b.Services.AddDbContext<Db>(o => o.UseSqlServer(b.Configuration.GetConnectionString("Db"), s => s.EnableRetryOnFailure()));
b.Services.AddHttpContextAccessor();
b.Services.AddSingleton<Limits>();
b.Services.AddScoped<Me>();
// The website passes the student's address on. Only believe it when the host says a proxy is in front.
// Each proxy adds one address at the end. Anything before those was sent by the visitor and may be invented.
b.Services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    if (b.Configuration.GetValue<bool>("TrustProxy")) { o.KnownIPNetworks.Clear(); o.KnownProxies.Clear(); o.ForwardLimit = Math.Max(1, b.Configuration.GetValue("ProxyCount", 1)); }
});

var app = b.Build();
app.UseForwardedHeaders();
app.Use(async (c, next) =>
{
    c.Response.Headers.CacheControl = "no-store";
    try
    {
        // Another website cannot add this header, so it cannot act in a student's name.
        if (!HttpMethods.IsGet(c.Request.Method) && c.Request.Headers["X-A2"] != "1") throw new Fail(400, "Bad request");
        await next();
    }
    catch (Fail f)
    {
        c.Response.StatusCode = f.Status;
        await c.Response.WriteAsJsonAsync(new { error = f.Message });
    }
    catch (BadHttpRequestException)
    {
        c.Response.StatusCode = 400;
        await c.Response.WriteAsJsonAsync(new { error = "Bad request" });
    }
    catch (Exception e) when (!c.Response.HasStarted && !c.RequestAborted.IsCancellationRequested)
    {
        app.Logger.LogError(e, "{Path}", c.Request.Path);
        c.Response.StatusCode = 500;
        await c.Response.WriteAsJsonAsync(new { error = "Something went wrong on our side. Please try again." });
    }
});

var api = app.MapGroup("/api");
api.MapGet("health", async (Db db) => { await db.Users.AnyAsync(); return new { ok = true }; });
Account.Map(api);
Sync.Map(api);
Groups.Map(api);
Community.Map(api);
Safety.Map(api);

using (var scope = app.Services.CreateScope()) await scope.ServiceProvider.GetRequiredService<Db>().Database.MigrateAsync();
app.Run();
