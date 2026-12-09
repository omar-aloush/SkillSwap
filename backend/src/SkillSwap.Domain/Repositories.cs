namespace SkillSwap.Domain;

// Contracts implemented by SkillSwap.Data (SQL Server). Services depend only on these interfaces,
// so the business layer can be unit-tested without a database.
public interface IAccountRepository
{
    Task<UserAccount?> GetByEmailAsync(string email);
    Task<UserAccount?> GetByIdAsync(int userId);
    Task<int> RegisterAsync(NewUser user);
    Task<int> CreateAdminAsync(int adminId, NewUser user);
    Task ChangePasswordAsync(int userId, string passwordHash);
    Task<Bootstrap> BootstrapAsync(int userId);
    Task UpdateProfileAsync(ProfileUpdate profile);
    Task MarkReadAsync(int userId, int? notificationId);
    Task AdjustCreditsAsync(int adminId, int userId, int amount, string reason);
}
public interface IExchangeRepository
{
    Task<int> CreateRequestAsync(int requesterId, int userSkillId, int availabilityId, DateTime startUtc);
    Task RespondAsync(int requestId, int teacherId, bool accept);
    Task CancelAsync(int requestId, int requesterId);
    Task CompleteAsync(int requestId, int learnerId);
    Task AddReviewAsync(int requestId, int reviewerId, byte rating, string? text);
}
public interface ITeachingRepository
{
    Task<int> SaveOfferAsync(OfferSave offer);
    Task DeleteOfferAsync(int userSkillId, int userId);
    Task<int> AddSlotAsync(int userId, string day, TimeSpan start, TimeSpan end);
    Task DeleteSlotAsync(int availabilityId, int userId);
    Task AddWantedAsync(int userId, int skillId);
    Task RemoveWantedAsync(int userId, int skillId);
    Task MoveWantedAsync(int userId, int skillId, int direction);
}
public interface IReportRepository
{
    Task<MemberReport> MemberAsync(int userId);
    Task<AdminReport> AdminAsync(int adminId);
}
