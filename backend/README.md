# SkillSwap API (C#)

ASP.NET Core 8 Web API between the React app and SQL Server. Every database call goes through a stored procedure in `database/03_queries.sql`.

| Project | Responsibility |
|---|---|
| `src/SkillSwap.Domain` | Models, business rules (`Rules.cs`), repository interfaces, `AppException` (error code + field) |
| `src/SkillSwap.Data` | Repositories with Dapper and Microsoft.Data.SqlClient. Calls stored procedures only and turns `THROW 500xx` from SQL into `AppException` codes |
| `src/SkillSwap.Services` | Validation and use cases (accounts, exchange, teaching). PBKDF2-SHA256 password hashing (100,000 iterations) |
| `src/SkillSwap.Api` | Controllers, JWT bearer auth, CORS, Swagger, error handler that returns `{ "code", "field" }` |
| `tests/SkillSwap.Tests` | xUnit tests of the rules and services with in-memory fake repositories (32 tests) |

## Run it

1. **SQL Server.** Easiest: restore `database/SkillSwap.bak` in SSMS (Databases → Restore Database → Device). Or, on Windows, use SQL Server or SQL Express and run `database/01_schema.sql`, `02_seed_data.sql` and `03_queries.sql` in SSMS, in that order. On macOS or Linux, use Docker:

       docker run -d --name skillswap-sql -e ACCEPT_EULA=Y -e 'MSSQL_SA_PASSWORD=SkillSwap#2026' -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest
       for f in 01_schema 02_seed_data 03_queries; do
         docker cp ../database/$f.sql skillswap-sql:/tmp/
         docker exec skillswap-sql /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P 'SkillSwap#2026' -C -b -i /tmp/$f.sql
       done

   On Apple silicon, Docker needs amd64 emulation (for example `colima start --arch x86_64 --vm-type vz --vz-rosetta`).

2. **API.** You need the .NET 8 SDK.

       dotnet test                                   # 32 tests
       ASPNETCORE_ENVIRONMENT=Development dotnet run --project src/SkillSwap.Api --urls http://localhost:5080

   Swagger: http://localhost:5080/swagger. Health check: http://localhost:5080/api/health.

3. **Web app in API mode.**

       cd ../skillswap-ui
       VITE_API_URL=http://localhost:5080 npm run dev

   Without `VITE_API_URL`, the web app runs offline on its built-in demo data.

## Configuration

`appsettings.Development.json` holds the local connection string and a development JWT key. For any other environment, set these through environment variables and do not commit them:

    ConnectionStrings__SkillSwap="Server=...;Database=SkillSwap;User Id=...;Password=..."
    Jwt__Key="at least 32 random characters"
    Cors__Origins__0="https://your-site"

## Endpoints

| Method | Path | Stored procedure |
|---|---|---|
| POST | `/api/auth/login` | `sp_GetUserByEmail` |
| POST | `/api/auth/register` | `sp_RegisterUser` (30-credit bonus) |
| GET | `/api/health` | — |
| PUT | `/api/account/password` | `sp_GetAccount`, `sp_ChangePassword` (current password required) |
| POST | `/api/admin/users` | `sp_CreateAdmin` (admins only) |
| GET | `/api/reports/me` | `sp_ReportMember` |
| GET | `/api/reports/admin` | `sp_ReportAdmin` (admins only) |
| GET | `/api/bootstrap` | `sp_Bootstrap` (everything the signed-in user may see) |
| PUT | `/api/profile` | `sp_UpdateProfile` |
| POST | `/api/notifications/read` | `sp_MarkNotificationsRead` |
| POST | `/api/admin/users/{id}/adjust` | `sp_AdminAdjustCredits` (admins only) |
| POST | `/api/requests` | `sp_CreateRequest` |
| POST | `/api/requests/{id}/respond` | `sp_RespondToRequest` |
| POST | `/api/requests/{id}/cancel` | `sp_CancelRequest` |
| POST | `/api/requests/{id}/complete` | `sp_CompleteSession` |
| POST | `/api/requests/{id}/review` | `sp_AddReview` |
| POST / PUT | `/api/offers`, `/api/offers/{id}` | `sp_SaveUserSkill` |
| DELETE | `/api/offers/{id}` | `sp_DeleteUserSkill` |
| POST / DELETE | `/api/availability`, `/api/availability/{id}` | `sp_AddAvailability`, `sp_DeleteAvailability` |
| POST / DELETE | `/api/wishlist/{skillId}` | `sp_AddWanted`, `sp_RemoveWanted` |
| POST | `/api/wishlist/{skillId}/move` | `sp_MoveWanted` |

Everything except login, register and health needs `Authorization: Bearer <token>`. Errors return HTTP 400, 401, 403 or 404 with a short code such as `{"code":"booked","field":null}`. The web app translates the code into English or Arabic.
