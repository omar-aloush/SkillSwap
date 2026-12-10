using Microsoft.AspNetCore.Mvc;
using SkillSwap.Domain;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Public teacher profile and the booking card: pick a day, then one of the teacher's free weekly slots.</summary>
public sealed class TeacherModel(ExchangeService exchange) : AppPage
{
    public sealed record Day(DateOnly Date, IReadOnlyList<AppData.FreeSlot> Slots) { public bool Open => Slots.Any(s => !s.Busy); }
    [BindProperty(SupportsGet = true)] public int? O { get; set; }
    [BindProperty(SupportsGet = true, Name = "day")] public int? DayIndex { get; set; }
    [BindProperty(SupportsGet = true)] public string? Slot { get; set; }
    [BindProperty(SupportsGet = true)] public bool All { get; set; }
    [BindProperty(SupportsGet = true)] public int? Sent { get; set; }
    public UserRow? Teacher { get; private set; }
    public List<OfferRow> Offers { get; private set; } = [];
    public OfferRow? Offer { get; private set; }
    public List<Day> Days { get; private set; } = [];
    public int Selected { get; private set; }
    public AppData.FreeSlot? Pick { get; private set; }
    public bool Mine => Teacher?.UserID == C.D.MeId;
    public string Url(int? day = null, string? slot = null) =>
        $"/teacher/{Teacher!.UserID}?o={Offer?.UserSkillID}&day={day ?? Selected}" + (slot is null ? "" : "&slot=" + Uri.EscapeDataString(slot));

    public IActionResult OnGet(int id)
    {
        Teacher = C.D.User(id);
        if (Teacher is null) return NotFound();
        Offers = C.D.Offers.Where(o => o.UserID == id).ToList();
        Offer = Offers.FirstOrDefault(o => o.UserSkillID == O) ?? Offers.FirstOrDefault();
        Days = Enumerable.Range(0, 14).Select(i => C.Today.AddDays(i)).Select(d => new Day(d, C.D.FreeSlots(id, d, C.Tz, C.Now))).ToList();
        Selected = DayIndex is >= 0 and < 14 ? DayIndex.Value : Math.Max(0, Days.FindIndex(d => d.Open));
        Pick = Days[Selected].Slots.FirstOrDefault(s => s.Key == Slot && !s.Busy);
        return Page();
    }

    public async Task<IActionResult> OnPostRequestAsync(int id, int offer, int slot, long start, int day)
    {
        var at = new DateTime(start, DateTimeKind.Utc);
        var rid = 0;
        if (await Try(async () => rid = await exchange.RequestAsync(C.D.MeId, offer, slot, at), C.T("requested_snack")))
            return Redirect($"/teacher/{id}?o={offer}&day={day}&sent={rid}");
        return Redirect($"/teacher/{id}?o={offer}&day={day}");
    }
}
