# Put the app online

Three parts: a **SQL Server database**, the **backend** (`a2-api`, .NET 10) and the **website** (`a2-prep`, Next.js). Students open only the website.

## Before you start
- Keep the GitHub repository **private**. The class handout words are in the source code. The public website itself leaves them out, and the build stops if one slips in.
- Do not set `NEXT_PUBLIC_EDITION=full` on a host.

## 1. Database
Create an SQL Server database, for example Azure SQL Database, or the database of a Windows host that offers .NET and SQL Server. Copy its connection string. Turn on automatic backups.

## 2. Backend
1. `cd a2-api`, then `dotnet publish -c Release -o publish`
2. Upload the `publish` folder to a host that runs .NET 10, for example Azure App Service.
3. Set there: `ConnectionStrings__Db` (from step 1), `ModeratorCode` (a long secret of your own).
4. Open `https://your-backend/api/health`. It must show `{"ok":true}`. The tables are made on the first start.

## 3. Website
1. On Vercel: import the repository and choose `a2-prep` as the root directory.
2. Set `API_URL` to the address of your backend, without `/` at the end. It is read during the build, so build again after a change. Also set `SITE_URL` to the address of the website, such as `https://example.com`. Link previews and the sitemap use it, and it is read during the build too.
3. Deploy and open the address. Create your account, then type the moderator code in Account → For moderators.

## 4. Check with two phones
Sign up on both, make a group, join with the code, send a message, log out and in again.

## Good to know
- Free plans often sleep: the first visit can take some seconds, and the open chat keeps the database awake, which may use up a free quota. Look at current prices and limits before you choose.
- Set `TrustProxy=true` only if nobody but the website can reach the backend, and set `ProxyCount` to the number of proxies on the way (Vercel in front of Azure App Service: 2). Without it, all students can share one sign-up limit (60 per hour).
- There is no password reset by email. Students need their recovery code.
- Look at the reports page every day. Strangers write to each other here.
- Checked by no teacher yet: words, sentences and the course texts. See `Public launch steps.md`.
