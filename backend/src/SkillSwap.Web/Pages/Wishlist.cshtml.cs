using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Skills the member wants to learn (in priority order) and saved teachers.</summary>
public sealed class WishlistModel(TeachingService teaching) : AppPage
{
    [BindProperty(SupportsGet = true)] public bool Add { get; set; }
    [BindProperty(SupportsGet = true)] public string? Q { get; set; }
    public void OnGet() { }
    public async Task<IActionResult> OnPostAddAsync(int skill) { await Try(() => teaching.AddWantedAsync(C.D.MeId, skill), C.T("wish_added")); return Redirect("/wishlist"); }
    public async Task<IActionResult> OnPostRemoveAsync(int skill) { await Try(() => teaching.RemoveWantedAsync(C.D.MeId, skill), C.T("wish_removed")); return Redirect("/wishlist"); }
    public async Task<IActionResult> OnPostMoveAsync(int skill, int dir) { await Try(() => teaching.MoveWantedAsync(C.D.MeId, skill, dir)); return Redirect("/wishlist"); }
}
