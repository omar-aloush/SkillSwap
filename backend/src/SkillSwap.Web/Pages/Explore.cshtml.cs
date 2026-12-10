using Microsoft.AspNetCore.Mvc;
using SkillSwap.Domain;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Marketplace with text search, category, price, rating, level and "free this week" filters.</summary>
public sealed class ExploreModel : AppPage
{
    [BindProperty(SupportsGet = true)] public string? Q { get; set; }
    [BindProperty(SupportsGet = true)] public int? Cat { get; set; }
    [BindProperty(SupportsGet = true)] public int Price { get; set; }
    [BindProperty(SupportsGet = true)] public double Rating { get; set; }
    [BindProperty(SupportsGet = true)] public string? Level { get; set; }
    [BindProperty(SupportsGet = true)] public bool Week { get; set; }
    [BindProperty(SupportsGet = true)] public string Sort { get; set; } = "rec";
    public List<OfferRow> List { get; private set; } = [];
    public bool Filtered => !string.IsNullOrWhiteSpace(Q) || Cat is not null || Price > 0 || Rating > 0 || !string.IsNullOrEmpty(Level) || Week;

    public string WeekUrl
    {
        get
        {
            var p = Request.Query.Where(x => x.Key != "week").SelectMany(x => x.Value.Select(v => $"{x.Key}={Uri.EscapeDataString(v ?? "")}")).ToList();
            if (!Week) p.Add("week=true");
            return "/explore" + (p.Count > 0 ? "?" + string.Join('&', p) : "");
        }
    }

    public void OnGet()
    {
        var d = C.D; var k = C.Cat; var needle = (Q ?? "").Trim().ToLowerInvariant();
        IEnumerable<OfferRow> a = d.Offers.Where(o => o.UserID != d.MeId);
        if (needle.Length > 0) a = a.Where(o =>
        {
            var s = k.Skill(o.SkillID); var u = d.User(o.UserID)!; var c = k.Cat(s.Cat);
            return string.Join(' ', s.En, s.Ar, C.FullName(u), k.SeedFor(u.Email, C.FullName(u))?.Ar, c.En, c.Ar, s.DescEn, s.DescAr).ToLowerInvariant().Contains(needle);
        });
        if (Cat is int cat) a = a.Where(o => k.Skill(o.SkillID).Cat == cat);
        if (Price > 0) a = a.Where(o => o.RequiredCredits <= Price);
        if (Rating > 0) a = a.Where(o => d.Rating(o.UserID).Avg >= Rating);
        if (!string.IsNullOrEmpty(Level)) a = a.Where(o => o.ProficiencyLevel == Level);
        if (Week)
        {
            var free = new Dictionary<int, bool>();
            bool Free(int uid) => free.TryGetValue(uid, out var f) ? f : free[uid] = Enumerable.Range(0, 7).Any(i => d.FreeSlots(uid, C.Today.AddDays(i), C.Tz, C.Now).Any(s => !s.Busy));
            a = a.Where(o => Free(o.UserID));
        }
        double Score(OfferRow o) { var r = d.Rating(o.UserID); return r.Avg * 10 + r.N / 4.0 - o.RequiredCredits; }
        List = (Sort switch
        {
            "rating" => a.OrderByDescending(o => d.Rating(o.UserID).Avg),
            "price" => a.OrderBy(o => o.RequiredCredits),
            _ => a.OrderByDescending(Score),
        }).ToList();
    }
}
