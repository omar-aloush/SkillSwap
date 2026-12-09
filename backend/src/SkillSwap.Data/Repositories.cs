using System.Data;
using Dapper;
using SkillSwap.Domain;

namespace SkillSwap.Data;

public sealed class AccountRepository(Db db) : IAccountRepository
{
    public Task<UserAccount?> GetByEmailAsync(string email) =>
        db.Run(cn => cn.QuerySingleOrDefaultAsync<UserAccount>("sp_GetUserByEmail", new { Email = email }, commandType: CommandType.StoredProcedure));

    public Task<int> RegisterAsync(NewUser u) => db.Scalar<int>("sp_RegisterUser", new
    { first_name = u.FirstName, last_name = u.LastName, Email = u.Email, PasswordHash = u.PasswordHash, Country = u.Country, TimeZone = u.TimeZone, Bio = u.Bio });

    public Task<UserAccount?> GetByIdAsync(int userId) =>
        db.Run(cn => cn.QuerySingleOrDefaultAsync<UserAccount>("sp_GetAccount", new { UserID = userId }, commandType: CommandType.StoredProcedure));
    public Task<int> CreateAdminAsync(int adminId, NewUser u) => db.Scalar<int>("sp_CreateAdmin", new
    { AdminID = adminId, first_name = u.FirstName, last_name = u.LastName, Email = u.Email, PasswordHash = u.PasswordHash, Country = u.Country, TimeZone = u.TimeZone });
    public Task ChangePasswordAsync(int userId, string hash) => db.Exec("sp_ChangePassword", new { UserID = userId, PasswordHash = hash });

    public Task<Bootstrap> BootstrapAsync(int userId) => db.Run(async cn =>
    {
        using var g = await cn.QueryMultipleAsync("sp_Bootstrap", new { UserID = userId }, commandType: CommandType.StoredProcedure);
        return new Bootstrap(userId,
            (await g.ReadAsync<UserRow>()).AsList(), (await g.ReadAsync<OfferRow>()).AsList(), (await g.ReadAsync<SlotRow>()).AsList(),
            (await g.ReadAsync<WantedRow>()).AsList(), (await g.ReadAsync<RequestRow>()).AsList(), (await g.ReadAsync<SessionRow>()).AsList(),
            (await g.ReadAsync<ReviewRow>()).AsList(), (await g.ReadAsync<LedgerRow>()).AsList(), (await g.ReadAsync<NotificationRow>()).AsList());
    });

    public Task UpdateProfileAsync(ProfileUpdate p) => db.Exec("sp_UpdateProfile", new
    { UserID = p.UserId, first_name = p.FirstName, last_name = p.LastName, Country = p.Country, TimeZone = p.TimeZone, Bio = p.Bio });
    public Task MarkReadAsync(int userId, int? id) => db.Exec("sp_MarkNotificationsRead", new { UserID = userId, NotificationID = id });
    public Task AdjustCreditsAsync(int adminId, int userId, int amount, string reason) =>
        db.Exec("sp_AdminAdjustCredits", new { AdminID = adminId, UserID = userId, Amount = amount, Reason = reason });
}

public sealed class ExchangeRepository(Db db) : IExchangeRepository
{
    public Task<int> CreateRequestAsync(int requesterId, int userSkillId, int availabilityId, DateTime startUtc) =>
        db.Scalar<int>("sp_CreateRequest", new { RequesterID = requesterId, UserSkillID = userSkillId, AvailabilityID = availabilityId, Start = startUtc });
    public Task RespondAsync(int requestId, int teacherId, bool accept) => db.Exec("sp_RespondToRequest", new { RequestID = requestId, TeacherID = teacherId, Accept = accept });
    public Task CancelAsync(int requestId, int requesterId) => db.Exec("sp_CancelRequest", new { RequestID = requestId, RequesterID = requesterId });
    public Task CompleteAsync(int requestId, int learnerId) => db.Exec("sp_CompleteSession", new { RequestID = requestId, LearnerID = learnerId });
    public Task AddReviewAsync(int requestId, int reviewerId, byte rating, string? text) =>
        db.Exec("sp_AddReview", new { RequestID = requestId, ReviewerID = reviewerId, Rating = rating, Text = text });
}

public sealed class TeachingRepository(Db db) : ITeachingRepository
{
    public Task<int> SaveOfferAsync(OfferSave o) => db.Scalar<int>("sp_SaveUserSkill", new
    { UserSkillID = o.UserSkillId, UserID = o.UserId, SkillID = o.SkillId, Level = o.Level, Experience = o.Experience, Evidence = o.Evidence, Credits = o.Credits });
    public Task DeleteOfferAsync(int id, int userId) => db.Exec("sp_DeleteUserSkill", new { UserSkillID = id, UserID = userId });
    public Task<int> AddSlotAsync(int userId, string day, TimeSpan start, TimeSpan end) =>
        db.Scalar<int>("sp_AddAvailability", new { UserID = userId, DayOfWeek = day, StartTime = start, EndTime = end });
    public Task DeleteSlotAsync(int id, int userId) => db.Exec("sp_DeleteAvailability", new { AvailabilityID = id, UserID = userId });
    public Task AddWantedAsync(int userId, int skillId) => db.Exec("sp_AddWanted", new { UserID = userId, SkillID = skillId });
    public Task RemoveWantedAsync(int userId, int skillId) => db.Exec("sp_RemoveWanted", new { UserID = userId, SkillID = skillId });
    public Task MoveWantedAsync(int userId, int skillId, int direction) => db.Exec("sp_MoveWanted", new { UserID = userId, SkillID = skillId, Direction = direction });
}

public sealed class ReportRepository(Db db) : IReportRepository
{
    public Task<MemberReport> MemberAsync(int userId) => db.Run(async cn =>
    {
        using var g = await cn.QueryMultipleAsync("sp_ReportMember", new { UserID = userId }, commandType: CommandType.StoredProcedure);
        return new MemberReport(await g.ReadSingleAsync<MemberSummary>(), (await g.ReadAsync<MemberMonth>()).AsList(),
            (await g.ReadAsync<SkillStat>()).AsList(), (await g.ReadAsync<SkillStat>()).AsList(), (await g.ReadAsync<RatingCount>()).AsList());
    });

    public Task<AdminReport> AdminAsync(int adminId) => db.Run(async cn =>
    {
        using var g = await cn.QueryMultipleAsync("sp_ReportAdmin", new { AdminID = adminId }, commandType: CommandType.StoredProcedure);
        return new AdminReport(await g.ReadSingleAsync<AdminSummary>(), (await g.ReadAsync<AdminMonth>()).AsList(), (await g.ReadAsync<CategoryStat>()).AsList(),
            (await g.ReadAsync<SkillRank>()).AsList(), (await g.ReadAsync<TeacherRank>()).AsList(), (await g.ReadAsync<StatusCount>()).AsList(),
            (await g.ReadAsync<CountryStat>()).AsList(), (await g.ReadAsync<FlowStat>()).AsList(), (await g.ReadAsync<GapStat>()).AsList());
    });
}
