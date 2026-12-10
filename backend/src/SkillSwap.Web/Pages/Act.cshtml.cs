using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Small actions used from many screens: sign out, save a teacher, mark notifications as read.</summary>
public sealed class ActModel(AccountService accounts) : AppPage
{
    public IActionResult OnGet() => Redirect("/");

    public async Task<IActionResult> OnPostSignOutAsync() { await HttpContext.SignOutAsync(); return Redirect("/signin"); }

    public IActionResult OnPostSave(int id, string? r)
    {
        var saved = C.Saved.ToList();
        var on = !saved.Remove(id); if (on) saved.Add(id);
        Response.Cookies.Append("ss_saved", string.Join(',', saved), new CookieOptions { MaxAge = TimeSpan.FromDays(365), SameSite = SameSiteMode.Lax, HttpOnly = true });
        Flash(C.T(on ? "saved_snack" : "unsaved_snack"));
        return Back(r, "/explore");
    }

    public async Task<IActionResult> OnPostReadAsync(int id, string? r) { await accounts.MarkReadAsync(C.D.MeId, id); return Back(r, "/notifications"); }
    public async Task<IActionResult> OnPostReadAllAsync(string? r) { await accounts.MarkReadAsync(C.D.MeId, null); return Back(r, "/notifications"); }
}
