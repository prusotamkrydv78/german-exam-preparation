# A2 Prep Nepal: backend

ASP.NET Core 10, Entity Framework Core, SQL Server. The website in `../a2-prep` passes every `/api/...` request on to it.

| Command | What it does |
|---|---|
| `dotnet run` | Start at http://localhost:5080. Creates and updates the database `A2PrepNepal` by itself |
| `node test-api.mjs http://localhost:5081` | Test a running **test** server with several students |
| `dotnet ef migrations add Name` | After a change in `Db.cs` |

Settings (environment variables, or `appsettings.Local.json`, which is never committed):

| Name | Meaning |
|---|---|
| `ConnectionStrings__Db` | SQL Server connection string |
| `ModeratorCode` | At least 12 characters. Whoever types it in Account becomes a moderator. Empty: nobody can |
| `TrustProxy` | `true` when only the website can reach this server. Then login limits see the student's address, not the website's |
| `ProxyCount` | With `TrustProxy`: how many proxies add an address on the way. 1 for only the website, 2 for Vercel in front of Azure App Service. Too low: students share a limit. Too high: a visitor can invent an address |
| `Urls` | Address to listen on, for example `http://0.0.0.0:8080` |

`Endpoints/` has one file per area: accounts, sync, groups, community, safety. Login limits are kept in memory, so run one copy of the server.
