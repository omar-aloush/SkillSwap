using SkillSwap.Domain;

namespace SkillSwap.Web.Infrastructure;

/// <summary>
/// Everything the signed-in user may see, loaded with one call to sp_Bootstrap, plus the lookups the pages share
/// (ratings, free time slots, sessions). All DateTime values are UTC.
/// </summary>
public sealed class AppData
{
    static DateTime U(DateTime d) => DateTime.SpecifyKind(d, DateTimeKind.Utc);
    readonly Dictionary<int, UserRow> users;
    readonly Dictionary<int, (double Avg, int N)> ratings;

    public int MeId { get; }
    public UserRow? MeOrNull => users.GetValueOrDefault(MeId);
    public UserRow Me => users[MeId];
    public IReadOnlyList<UserRow> Users { get; }
    public IReadOnlyList<OfferRow> Offers { get; }
    public IReadOnlyList<SlotRow> Slots { get; }
    public IReadOnlyList<WantedRow> Wanted { get; }
    public IReadOnlyList<RequestRow> Requests { get; }
    public IReadOnlyList<SessionRow> Sessions { get; }
    public IReadOnlyList<ReviewRow> Reviews { get; }
    public IReadOnlyList<LedgerRow> Ledger { get; }
    public IReadOnlyList<NotificationRow> Notifications { get; }

    public AppData(Bootstrap b)
    {
        MeId = b.Me;
        Users = b.Users; users = b.Users.ToDictionary(u => u.UserID);
        Offers = b.Offers; Slots = b.Slots; Wanted = b.Wanted.OrderBy(w => w.Priority).ToList(); Sessions = b.Sessions;
        Requests = b.Requests.Select(r => r with { CreatedAt = U(r.CreatedAt), SelectedStartDateTime = U(r.SelectedStartDateTime), SelectedEndDateTime = U(r.SelectedEndDateTime) }).ToList();
        Reviews = b.Reviews.Select(v => v with { CreatedAt = U(v.CreatedAt) }).ToList();
        Ledger = b.Ledger.Select(x => x with { TransactionDate = U(x.TransactionDate) }).ToList();
        Notifications = b.Notifications.Select(n => n with { CreatedAt = U(n.CreatedAt) }).ToList();
        ratings = Reviews.GroupBy(v => v.RevieweeID).ToDictionary(g => g.Key, g => (g.Average(v => (double)v.Rating), g.Count()));
    }

    public UserRow? User(int? id) => id is int i ? users.GetValueOrDefault(i) : null;
    public OfferRow? Offer(int id) => Offers.FirstOrDefault(o => o.UserSkillID == id);
    public RequestRow? Request(int id) => Requests.FirstOrDefault(r => r.RequestID == id);
    public (double Avg, int N) Rating(int uid) => ratings.GetValueOrDefault(uid);
    public int Taught(int uid) => Requests.Count(r => r.ReceiverID == uid && r.Status == "Completed");
    public bool IsLearner(RequestRow r) => r.RequesterID == MeId;
    public int OtherParty(RequestRow r) => r.RequesterID == MeId ? r.ReceiverID : r.RequesterID ?? 0;

    public IEnumerable<(SessionRow S, RequestRow R)> SessionsOf(bool learner) =>
        Sessions.Select(s => (S: s, R: Request(s.RequestID)!)).Where(x => x.R is not null && (learner ? x.R.RequesterID == MeId : x.R.ReceiverID == MeId));
    public IEnumerable<RequestRow> Incoming() => Requests.Where(r => r.ReceiverID == MeId && r.Status == "Pending");
    public int Unread => Notifications.Count(n => !n.IsRead);

    public bool BusyAt(int teacher, DateTime start, DateTime end) =>
        Requests.Any(r => r.ReceiverID == teacher && (r.Status is "Accepted" or "Completed") && r.SelectedStartDateTime < end && r.SelectedEndDateTime > start);
    public bool MineAt(int teacher, DateTime start) =>
        Requests.Any(r => r.RequesterID == MeId && r.ReceiverID == teacher && r.Status == "Pending" && r.SelectedStartDateTime == start);

    public sealed record FreeSlot(int SlotId, DateTime Start, DateTime End, bool Busy, bool Mine)
    {
        public string Key => $"{SlotId}|{Start.Ticks}";
    }

    /// <summary>
    /// The teacher's weekly slots are in the teacher's own time zone. Returns the occurrences that fall on
    /// <paramref name="day"/> in the viewer's time zone, never in the past.
    /// </summary>
    public IReadOnlyList<FreeSlot> FreeSlots(int teacherId, DateOnly day, TimeZoneInfo viewer, DateTime nowUtc)
    {
        var t = User(teacherId); if (t is null) return [];
        var ttz = Zones.Find(t.TimeZone);
        var list = new List<FreeSlot>();
        foreach (var offset in new[] { -1, 0, 1 })
        {
            var d = day.AddDays(offset);
            foreach (var s in Slots.Where(s => s.UserID == teacherId && s.DayOfWeek == Rules.Days[(int)d.DayOfWeek]))
            {
                var local = d.ToDateTime(TimeOnly.FromTimeSpan(s.StartTime));
                if (ttz.IsInvalidTime(local)) continue;
                var start = TimeZoneInfo.ConvertTimeToUtc(local, ttz);
                var end = start + (s.EndTime - s.StartTime);
                if (start <= nowUtc || DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(start, viewer)) != day) continue;
                var mine = MineAt(teacherId, start);
                list.Add(new FreeSlot(s.AvailabilityID, start, end, mine || BusyAt(teacherId, start, end), mine));
            }
        }
        return list.OrderBy(x => x.Start).ToList();
    }
}

public static class Zones
{
    public static TimeZoneInfo Find(string? id)
    {
        try { return TimeZoneInfo.FindSystemTimeZoneById(id ?? "Asia/Amman"); }
        catch (TimeZoneNotFoundException) { return TimeZoneInfo.Utc; }
        catch (InvalidTimeZoneException) { return TimeZoneInfo.Utc; }
    }
}
