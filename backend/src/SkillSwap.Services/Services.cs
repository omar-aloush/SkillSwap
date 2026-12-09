using SkillSwap.Domain;

namespace SkillSwap.Services;

public sealed record LoginResult(int UserId, string Role);
public sealed record RegisterInput(string? FirstName, string? LastName, string? Email, string? Password, string? Country, string? TimeZone, string? Bio);
public sealed record ProfileInput(string? FirstName, string? LastName, string? Country, string? TimeZone, string? Bio);
public sealed record OfferInput(int? SkillId, string? Level, int Price, int Years, string? Evidence);

/// <summary>Sign-in, registration, profile, notifications and admin credit adjustments.</summary>
public sealed class AccountService(IAccountRepository repo)
{
    public async Task<LoginResult> LoginAsync(string? email, string? password)
    {
        var acc = await repo.GetByEmailAsync((email ?? "").Trim().ToLowerInvariant());
        if (acc is null || string.IsNullOrEmpty(password) || !PasswordHasher.Verify(password, acc.PasswordHash)) throw new AppException("err_login", 401);
        return new LoginResult(acc.UserID, acc.Role);
    }
    public async Task<LoginResult> RegisterAsync(RegisterInput i) => new(await repo.RegisterAsync(NewAccount(i)), "Member");

    /// <summary>Admins create other admins from the Administration page. The database checks the role again.</summary>
    public Task<int> CreateAdminAsync(int admin, string role, RegisterInput i)
    {
        if (role != "Admin") throw AppException.Forbidden("admins_only");
        return repo.CreateAdminAsync(admin, NewAccount(i with { Bio = null }));
    }

    public async Task ChangePasswordAsync(int me, string? current, string? next)
    {
        var acc = await repo.GetByIdAsync(me) ?? throw AppException.NotFound();
        if (string.IsNullOrEmpty(current) || !PasswordHasher.Verify(current, acc.PasswordHash)) throw new AppException("err_pw_current", field: "current");
        Rules.Password(next, "next");
        if (next == current) throw new AppException("err_pw_same", field: "next");
        await repo.ChangePasswordAsync(me, PasswordHasher.Hash(next!));
    }

    private static NewUser NewAccount(RegisterInput i)
    {
        var first = Rules.Name(i.FirstName, "first"); var last = Rules.Name(i.LastName, "last"); var email = Rules.Email(i.Email);
        Rules.Password(i.Password);
        return new NewUser(first, last, email, PasswordHasher.Hash(i.Password!), Rules.Required(i.Country, 100, "country"), Rules.Required(i.TimeZone, 64, "tz"), Rules.Text(i.Bio, 200, "err_bio", "bio"));
    }
    public Task<Bootstrap> BootstrapAsync(int me) => repo.BootstrapAsync(me);
    public Task UpdateProfileAsync(int me, ProfileInput i) => repo.UpdateProfileAsync(new ProfileUpdate(me, Rules.Name(i.FirstName, "first"), Rules.Name(i.LastName, "last"),
        Rules.Required(i.Country, 100, "country"), Rules.Required(i.TimeZone, 64, "tz"), Rules.Text(i.Bio, 200, "err_bio", "bio")));
    public Task MarkReadAsync(int me, int? id) => repo.MarkReadAsync(me, id);
    public Task AdjustAsync(int admin, string role, int userId, int amount, string? reason)
    {
        if (role != "Admin") throw AppException.Forbidden("admins_only");
        var why = (reason ?? "").Trim();
        if (why.Length == 0 || why.Length > 200) throw new AppException("err_reason", field: "reason");
        return repo.AdjustCreditsAsync(admin, userId, Rules.Amount(amount), why);
    }
}

/// <summary>Requests, sessions and reviews. The database re-checks every rule inside a transaction.</summary>
public sealed class ExchangeService(IExchangeRepository repo, TimeProvider clock)
{
    public Task<int> RequestAsync(int me, int offerId, int slotId, DateTime startUtc)
    {
        if (startUtc.Kind != DateTimeKind.Utc) startUtc = DateTime.SpecifyKind(startUtc, DateTimeKind.Utc);
        if (startUtc <= clock.GetUtcNow().UtcDateTime) throw new AppException("err_past");
        if (startUtc > clock.GetUtcNow().UtcDateTime.AddDays(60)) throw new AppException("err_too_far");
        return repo.CreateRequestAsync(me, offerId, slotId, startUtc);
    }
    public Task RespondAsync(int me, int requestId, bool accept) => repo.RespondAsync(requestId, me, accept);
    public Task CancelAsync(int me, int requestId) => repo.CancelAsync(requestId, me);
    public Task CompleteAsync(int me, int requestId) => repo.CompleteAsync(requestId, me);
    public Task ReviewAsync(int me, int requestId, int stars, string? text) => repo.AddReviewAsync(requestId, me, Rules.Rating(stars), Rules.Text(text, 1000, "err_review", "text"));
}

/// <summary>Skills a member teaches, weekly availability and the wishlist.</summary>
public sealed class TeachingService(ITeachingRepository repo)
{
    public Task<int> SaveOfferAsync(int me, int? offerId, OfferInput i)
    {
        if (offerId is null && i.SkillId is null or < 1) throw new AppException("err_skill", field: "skill");
        var years = Rules.Years(i.Years);
        return repo.SaveOfferAsync(new OfferSave(offerId, me, i.SkillId ?? 0, Rules.Level(i.Level), $"{years} years of experience", Rules.Text(i.Evidence, 500, "err_evidence", "evidence"), Rules.Price(i.Price)));
    }
    public Task DeleteOfferAsync(int me, int id) => repo.DeleteOfferAsync(id, me);
    public Task<int> AddSlotAsync(int me, int day, int start, int end)
    {
        Rules.Hours(start, end);
        return repo.AddSlotAsync(me, Rules.Day(day), TimeSpan.FromHours(start), end == 24 ? new TimeSpan(23, 59, 0) : TimeSpan.FromHours(end));
    }
    public Task DeleteSlotAsync(int me, int id) => repo.DeleteSlotAsync(id, me);
    public Task AddWantedAsync(int me, int skillId) => repo.AddWantedAsync(me, skillId);
    public Task RemoveWantedAsync(int me, int skillId) => repo.RemoveWantedAsync(me, skillId);
    public Task MoveWantedAsync(int me, int skillId, int dir) => repo.MoveWantedAsync(me, skillId, Rules.Direction(dir));
}

/// <summary>Statistical reports: every member sees their own activity, admins also see the whole platform.</summary>
public sealed class ReportService(IReportRepository repo)
{
    public Task<MemberReport> MemberAsync(int me) => repo.MemberAsync(me);
    public Task<AdminReport> AdminAsync(int me, string role) => role == "Admin" ? repo.AdminAsync(me) : throw AppException.Forbidden("admins_only");
}
