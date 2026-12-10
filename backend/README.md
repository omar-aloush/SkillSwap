# SkillSwap application (C#, ASP.NET Core 8 Razor Pages)

Every screen is a Razor page (`.cshtml` + a C# PageModel). Pages call C# services, services call stored procedures in `database/03_queries.sql`, and nothing touches SQL Server any other way.

    Browser -> Razor Pages (SkillSwap.Web) -> Services -> Data (stored procedures) -> SQL Server

| Project | Responsibility |
|---|---|
| `src/SkillSwap.Web` | Razor Pages (13 screens), shared layout, cookie sign-in, antiforgery tokens, English/Arabic (right-to-left), light/dark theme, phone layout |
| `src/SkillSwap.Services` | Validation and use cases: accounts, exchange, teaching, reports. PBKDF2-SHA256 password hashing (100,000 iterations) |
| `src/SkillSwap.Data` | Repositories with Dapper and Microsoft.Data.SqlClient. Stored procedures only; `THROW 500xx` errors from SQL become error codes |
| `src/SkillSwap.Domain` | Models, business rules (`Rules.cs`), repository interfaces, `AppException` (error code + form field) |
| `tests/SkillSwap.Tests` | 35 xUnit tests (rules, services, booking time slots) |
| `tests/e2e/e2e.mjs` | Browser test of every screen against SQL Server; also saves the report screenshots |

## Run it

1. **SQL Server.** Restore `database/SkillSwap.bak` in SSMS (Databases → Restore Database → Device), or run the three scripts in order. On macOS or Linux, Docker works:

       docker run -d --name skillswap-sql -e ACCEPT_EULA=Y -e 'MSSQL_SA_PASSWORD=SkillSwap#2026' -p 1433:1433 mcr.microsoft.com/mssql/server:2022-latest

2. **Connection string.** Edit `src/SkillSwap.Web/appsettings.Development.json`, or set `ConnectionStrings__SkillSwap` in the environment.
3. **Run.** With the .NET 8 SDK:

       dotnet test                                    # 35 tests
       dotnet run --project src/SkillSwap.Web         # http://localhost:5100

## Pages

| URL | Page handlers | Stored procedures |
|---|---|---|
| `/signin` | SignIn, Register | `sp_GetUserByEmail`, `sp_RegisterUser` |
| `/`, `/explore`, `/wallet`, `/brand` | (read only) | `sp_Bootstrap` |
| `/teacher/{id}` | Request | `sp_CreateRequest` |
| `/learning` | Complete, Cancel, Review | `sp_CompleteSession`, `sp_CancelRequest`, `sp_AddReview` |
| `/teaching` | Respond, SaveSkill, RemoveSkill, AddSlot, RemoveSlot, Review | `sp_RespondToRequest`, `sp_SaveUserSkill`, `sp_DeleteUserSkill`, `sp_AddAvailability`, `sp_DeleteAvailability`, `sp_AddReview` |
| `/wishlist` | Add, Remove, Move | `sp_AddWanted`, `sp_RemoveWanted`, `sp_MoveWanted` |
| `/notifications`, `/act/read` | Read, ReadAll | `sp_MarkNotificationsRead` |
| `/profile` | Save, Password | `sp_UpdateProfile`, `sp_GetAccount`, `sp_ChangePassword` |
| `/admin` (admins only) | Adjust, CreateAdmin | `sp_AdminAdjustCredits`, `sp_CreateAdmin` |
| `/reports` | my activity, platform (admins) | `sp_ReportMember`, `sp_ReportAdmin` |

The English/Arabic strings and the bilingual skill catalogue are in `src/SkillSwap.Web/Resources/`.
