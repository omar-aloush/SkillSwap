using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>The learner's sessions: upcoming, requests sent, and past sessions to review.</summary>
public sealed class LearningModel(ExchangeService exchange) : AppPage
{
    [BindProperty(SupportsGet = true)] public string Tab { get; set; } = "upcoming";
    [BindProperty(SupportsGet = true)] public int? Review { get; set; }
    string Here => $"/learning?tab={Tab}";

    public void OnGet() { }

    public async Task<IActionResult> OnPostCompleteAsync(int rid)
    {
        var credits = C.D.Request(rid)?.Credits ?? 0;
        await Try(() => exchange.CompleteAsync(C.D.MeId, rid), C.T("completed_snack", ("n", C.Pl(credits, "credits"))));
        return Redirect(Here);
    }
    public async Task<IActionResult> OnPostCancelAsync(int rid) { await Try(() => exchange.CancelAsync(C.D.MeId, rid), C.T("req_cancelled")); return Redirect(Here); }
    public async Task<IActionResult> OnPostReviewAsync(int rid, int stars, string? text)
    {
        if (await Try(() => exchange.ReviewAsync(C.D.MeId, rid, stars, string.IsNullOrWhiteSpace(text) ? C.L("Great session.", "جلسة رائعة.") : text), C.T("published"), "text"))
            return Redirect(Here);
        Review = rid; return Page();
    }
}
