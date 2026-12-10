using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>The teacher's workspace: incoming requests, sessions, offered skills and weekly availability.</summary>
public sealed class TeachingModel(ExchangeService exchange, TeachingService teaching) : AppPage
{
    public sealed class SkillForm { public int? Skill { get; set; } public string Level { get; set; } = "Intermediate"; public int Price { get; set; } = 2; public int Years { get; set; } = 1; public string? Evidence { get; set; } }
    public sealed class SlotForm { public int Day { get; set; } = 1; public int Start { get; set; } = 17; public int End { get; set; } = 19; }
    [BindProperty(SupportsGet = true, Name = "skill")] public string? SkillDialog { get; set; }
    [BindProperty(SupportsGet = true)] public int? Review { get; set; }
    [BindProperty] public SkillForm F { get; set; } = new();
    [BindProperty] public SlotForm S { get; set; } = new();

    public void OnGet()
    {
        if (int.TryParse(SkillDialog, out var id) && C.D.Offer(id) is { } o && o.UserID == C.D.MeId)
            F = new SkillForm { Skill = o.SkillID, Level = o.ProficiencyLevel, Price = o.RequiredCredits, Years = C.Years(o), Evidence = o.Evidence };
    }

    public async Task<IActionResult> OnPostRespondAsync(int rid, bool accept)
    {
        await Try(() => exchange.RespondAsync(C.D.MeId, rid, accept), C.T(accept ? "accepted_snack" : "declined_snack"));
        return Redirect("/teaching");
    }

    public async Task<IActionResult> OnPostSaveSkillAsync(int? id)
    {
        if (await Try(() => teaching.SaveOfferAsync(C.D.MeId, id, new OfferInput(F.Skill, F.Level, F.Price, F.Years, F.Evidence)), C.T("skill_saved"), "skill"))
            return Redirect("/teaching");
        SkillDialog = id?.ToString() ?? "new"; return Page();
    }

    public async Task<IActionResult> OnPostRemoveSkillAsync(int id)
    {
        var name = C.D.Offer(id) is { } o ? C.L(C.Cat.Skill(o.SkillID)) : "";
        await Try(() => teaching.DeleteOfferAsync(C.D.MeId, id), C.T("removed", ("s", name)));
        return Redirect("/teaching");
    }

    public async Task<IActionResult> OnPostAddSlotAsync()
    {
        if (await Try(() => teaching.AddSlotAsync(C.D.MeId, S.Day, S.Start, S.End), C.T("slot_added"), "slot")) return Redirect("/teaching#availability");
        return Page();
    }

    public async Task<IActionResult> OnPostRemoveSlotAsync(int id) { await Try(() => teaching.DeleteSlotAsync(C.D.MeId, id), C.T("slot_removed")); return Redirect("/teaching#availability"); }

    public async Task<IActionResult> OnPostReviewAsync(int rid, int stars, string? text)
    {
        if (await Try(() => exchange.ReviewAsync(C.D.MeId, rid, stars, string.IsNullOrWhiteSpace(text) ? C.L("Great session.", "جلسة رائعة.") : text), C.T("published"), "text"))
            return Redirect("/teaching");
        Review = rid; return Page();
    }
}
