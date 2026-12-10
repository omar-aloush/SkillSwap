using SkillSwap.Domain;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Tests;

/// <summary>The booking card turns a teacher's weekly slots into real dates in the viewer's time zone.</summary>
public class BookingSlotTests
{
    static readonly TimeZoneInfo Amman = Zones.Find("Asia/Amman"), Madrid = Zones.Find("Europe/Madrid");
    static UserRow U(int id, string tz) => new(id, "A", "B", null, "Member", null, "Jordan", tz, 30);
    static AppData Data(IReadOnlyList<RequestRow> requests) => new(new Bootstrap(1, [U(1, "Asia/Amman"), U(2, "Europe/Madrid")],
        [new OfferRow(1, 2, 1, "Advanced", "3 years", null, 3)], [new SlotRow(1, 2, "Mon", new TimeSpan(17, 0, 0), new TimeSpan(19, 0, 0))],
        [], requests, [], [], [], []));
    static readonly DateOnly Monday = new(2026, 12, 14);
    static readonly DateTime Now = new(2026, 12, 10, 12, 0, 0, DateTimeKind.Utc);

    [Fact] public void Slot_uses_the_teacher_time_zone_and_shows_in_the_viewer_time_zone()
    {
        var s = Assert.Single(Data([]).FreeSlots(2, Monday, Amman, Now));
        Assert.Equal(new DateTime(2026, 12, 14, 16, 0, 0, DateTimeKind.Utc), s.Start);   // 17:00 in Madrid (UTC+1)
        Assert.Equal(TimeSpan.FromHours(2), s.End - s.Start);
        Assert.Equal(19, TimeZoneInfo.ConvertTimeFromUtc(s.Start, Amman).Hour);         // 19:00 in Amman (UTC+3)
        Assert.False(s.Busy);
    }
    [Fact] public void Confirmed_booking_makes_the_slot_busy()
    {
        var start = new DateTime(2026, 12, 14, 16, 0, 0, DateTimeKind.Utc);
        var booked = new RequestRow(9, null, 2, 1, 1, 3, "Accepted", Now, start, start.AddHours(2));
        Assert.True(Assert.Single(Data([booked]).FreeSlots(2, Monday, Amman, Now)).Busy);
    }
    [Fact] public void Past_slots_are_never_offered() =>
        Assert.Empty(Data([]).FreeSlots(2, Monday, Madrid, new DateTime(2026, 12, 15, 0, 0, 0, DateTimeKind.Utc)));
}
