# SkillSwap - submission package

SkillSwap is a credit-based skill-sharing platform built with **C# ASP.NET Core 8 Razor Pages** on **Microsoft SQL Server**.

| Folder | Content |
|---|---|
| `backend/` | The application (C# solution `SkillSwap.sln`): Razor Pages web app, services, data layer and tests. See `backend/README.md` |
| `database/01_schema.sql` | Database creation script (SQL Server) with keys, checks and the booking trigger |
| `database/02_seed_data.sql` | Sample data: 36 users, 40 skills, 65 offers, 108 slots, 174 requests, 169 sessions, 155 reviews, 329 notifications, 298 ledger rows |
| `database/03_queries.sql` | Every query and stored procedure the application uses, including the reports |
| `database/SkillSwap.bak` | SQL Server backup of the database with the sample data (restore in SSMS) |
| `docs/SkillSwap_Report.pdf` | Final report: analysis, ER diagram, schema, implementation, all screens and workload |
| `docs/diagrams/` | ER and schema diagrams (SVG), built from the real schema |
| `docs/screens/` | 48 screenshots of the Razor Pages app (English, Arabic, dark theme, phone) |

## Run it with Docker (easiest)

Install Docker Desktop, then from this folder:

    docker compose up --build

The first start takes a few minutes: it downloads SQL Server, builds the app and loads the sample data. Then open http://localhost:5100.
`docker compose down` stops everything and keeps the data; `docker compose down -v` also deletes the database so the next start begins with fresh sample data.
If port 1433 or 5100 is already in use: `DB_PORT=1434 WEB_PORT=5200 docker compose up --build`.

## Run it without Docker

1. Create the database: restore `database/SkillSwap.bak` in SSMS, or run `01_schema.sql`, `02_seed_data.sql`, `03_queries.sql` in that order.
2. Set the connection string in `backend/src/SkillSwap.Web/appsettings.Development.json`.
3. `cd backend` then `dotnet run --project src/SkillSwap.Web` and open http://localhost:5100.

Demo accounts (password `demo1234`): omar.aloush1@skillswap.app (member), layla.haddad2@skillswap.app (admin).
