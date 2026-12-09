namespace SkillSwap.Domain;

// Row shapes returned by the database (column names match the SQL result sets).
public sealed record UserAccount(int UserID, string first_name, string last_name, string Email, string PasswordHash, string Role);
public sealed record UserRow(int UserID, string first_name, string last_name, string? Email, string Role, string? Bio, string? Country, string? TimeZone, int CreditBalance);
public sealed record OfferRow(int UserSkillID, int UserID, int SkillID, string ProficiencyLevel, string? Experience, string? Evidence, int RequiredCredits);
public sealed record SlotRow(int AvailabilityID, int UserID, string DayOfWeek, TimeSpan StartTime, TimeSpan EndTime);
public sealed record WantedRow(int UserID, int SkillID, int? Priority);
public sealed record RequestRow(int RequestID, int? RequesterID, int ReceiverID, int UserSkillID, int AvailabilityID, int Credits, string Status, DateTime CreatedAt, DateTime SelectedStartDateTime, DateTime SelectedEndDateTime);
public sealed record SessionRow(int SessionID, int RequestID, string SessionStatus, string? MeetingLink);
public sealed record ReviewRow(int ReviewID, int RequestID, int ReviewerID, int RevieweeID, byte Rating, string? ReviewText, DateTime CreatedAt);
public sealed record LedgerRow(int TransactionID, int UserID, int? RequestID, int Amount, string TransactionType, short? Direction, string? Note, DateTime TransactionDate);
public sealed record NotificationRow(int NotificationID, string NotificationType, bool IsRead, DateTime CreatedAt, int? RequestID, int? ReviewID);

public sealed record Bootstrap(int Me, IReadOnlyList<UserRow> Users, IReadOnlyList<OfferRow> Offers, IReadOnlyList<SlotRow> Slots, IReadOnlyList<WantedRow> Wanted,
    IReadOnlyList<RequestRow> Requests, IReadOnlyList<SessionRow> Sessions, IReadOnlyList<ReviewRow> Reviews, IReadOnlyList<LedgerRow> Ledger, IReadOnlyList<NotificationRow> Notifications);

public sealed record NewUser(string FirstName, string LastName, string Email, string PasswordHash, string Country, string TimeZone, string? Bio);
public sealed record ProfileUpdate(int UserId, string FirstName, string LastName, string Country, string TimeZone, string? Bio);
public sealed record OfferSave(int? UserSkillId, int UserId, int SkillId, string Level, string? Experience, string? Evidence, int Credits);

// Reports (sp_ReportMember / sp_ReportAdmin). IDs are database IDs; the web app shows names.
public sealed record MemberSummary(int Learned, int Taught, int Earned, int Spent, decimal HoursLearned, decimal HoursTaught, decimal? AvgRating, int Reviews, int Received, int Accepted, int Declined, int Upcoming);
public sealed record MemberMonth(string Month, int Learned, int Taught, int Earned, int Spent);
public sealed record SkillStat(int SkillID, int Sessions, int Credits, decimal? AvgRating);
public sealed record RatingCount(byte Rating, int Total);
public sealed record MemberReport(MemberSummary Summary, IReadOnlyList<MemberMonth> Months, IReadOnlyList<SkillStat> Teaching, IReadOnlyList<SkillStat> Learning, IReadOnlyList<RatingCount> Ratings);

public sealed record AdminSummary(int Members, int Admins, int Active, int Requests, int Completed, int Transferred, int Circulation, decimal? AvgRating, int Reviews, decimal? AcceptRate);
public sealed record AdminMonth(string Month, int Joined, int Requests, int Completed, int Credits);
public sealed record CategoryStat(int CategoryID, int Teachers, int Offers, decimal? AvgPrice, int Sessions, int Credits, decimal? AvgRating);
public sealed record SkillRank(int SkillID, int Teachers, int Wanted, int Sessions, int Credits, decimal? AvgPrice, decimal? AvgRating);
public sealed record TeacherRank(int UserID, int Sessions, int Credits, decimal? AvgRating, int Reviews);
public sealed record StatusCount(string Status, int Total);
public sealed record CountryStat(string Country, int Members, int Credits);
public sealed record FlowStat(string TransactionType, int Rows, int Credits);
public sealed record GapStat(int SkillID, int Wanted, int Teachers);
public sealed record AdminReport(AdminSummary Summary, IReadOnlyList<AdminMonth> Months, IReadOnlyList<CategoryStat> Categories, IReadOnlyList<SkillRank> Skills,
    IReadOnlyList<TeacherRank> Teachers, IReadOnlyList<StatusCount> Statuses, IReadOnlyList<CountryStat> Countries, IReadOnlyList<FlowStat> Flow, IReadOnlyList<GapStat> Gaps);
