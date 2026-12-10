using SkillSwap.Domain;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

public sealed class IndexModel : AppPage
{
    public (SessionRow S, RequestRow R)? Next { get; private set; }
    public List<OfferRow> Top { get; } = [];
    public List<OfferRow> Recommended { get; } = [];
    public List<OfferRow> Others { get; private set; } = [];
    public DateTime Confirmed { get; private set; }

    public void OnGet()
    {
        var d = C.D;
        Next = d.SessionsOf(true).Concat(d.SessionsOf(false)).Where(x => x.S.SessionStatus == "Scheduled" && x.R.SelectedEndDateTime > C.Now)
            .OrderBy(x => x.R.SelectedStartDateTime).Cast<(SessionRow, RequestRow)?>().FirstOrDefault();
        Others = d.Offers.Where(o => o.UserID != d.MeId).ToList();
        Top.AddRange(Others.OrderByDescending(o => d.Rating(o.UserID).Avg).ThenByDescending(o => d.Rating(o.UserID).N).DistinctBy(o => o.UserID).Take(4));
        Recommended.AddRange(d.Wanted.Select(w => Others.Where(o => o.SkillID == w.SkillID).OrderByDescending(o => d.Rating(o.UserID).Avg).FirstOrDefault())
            .OfType<OfferRow>().Take(4));
        // the "session confirmed" pill in the hero shows a real upcoming slot of a sample teacher
        Confirmed = Enumerable.Range(0, 7).SelectMany(i => d.FreeSlots(8, C.Today.AddDays(i), C.Tz, C.Now)).Select(s => s.Start).DefaultIfEmpty(C.Now).First();
    }
}
