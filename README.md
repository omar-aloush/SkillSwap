# SkillSwap - submission package

| Folder | Content |
|---|---|
| `skillswap-ui/` | The web application (React). `cd skillswap-ui && npm install && npm run dev` |
| `backend/` | C# ASP.NET Core 8 Web API (Domain, Data, Services, Api layers + xUnit tests). See `backend/README.md` |
| `database/01_schema.sql` | Database creation script (SQL Server) with keys, checks and the booking trigger |
| `database/02_seed_data.sql` | Sample data: 36 users, 40 skills, 65 offers, 108 slots, 174 requests, 169 sessions, 155 reviews, 329 notifications, 298 ledger rows |
| `database/03_queries.sql` | Every query and stored procedure the application needs, including the reports |
| `database/SkillSwap.bak` | SQL Server backup of the database with the sample data (restore in SSMS) |
| `database/generate_seed.mjs` | Regenerates the seed from the app's dataset (`node generate_seed.mjs`) |
| `docs/SkillSwap_Report.pdf` | Final report: analysis, ER diagram, schema, implementation, all screens and workload |
| `docs/diagrams/` | ER and schema diagrams (SVG), built by `docs/build_diagrams.mjs` from the real schema |
| `docs/screens/` | 48 screenshots (English, Arabic, dark theme, phone) |
| `docs/image-prompts.md` | Prompts used to generate the 3D artwork |

Run order in SSMS: 01 → 02 → 03. Backup: `BACKUP DATABASE SkillSwap TO DISK='SkillSwap.bak'`.

Full stack: create the database, start the API (`cd backend && dotnet run --project src/SkillSwap.Api --urls http://localhost:5080` with `ASPNETCORE_ENVIRONMENT=Development`), then start the web app with `VITE_API_URL=http://localhost:5080 npm run dev`. Without `VITE_API_URL` the web app runs offline on built-in demo data.

Demo accounts (password `demo1234`): omar.aloush1@skillswap.app (member), layla.haddad2@skillswap.app (admin).
