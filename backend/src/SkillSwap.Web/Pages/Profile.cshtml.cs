using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Edit the profile, choose theme and language, and change the password (current password required).</summary>
public sealed class ProfileModel(AccountService accounts) : AppPage
{
    public sealed class ProfileForm { public string? First { get; set; } public string? Last { get; set; } public int Country { get; set; } public string Tz { get; set; } = ""; public string? Bio { get; set; } }
    public sealed class PasswordForm { public string? Current { get; set; } public string? Next { get; set; } public string? Confirm { get; set; } }
    [BindProperty] public ProfileForm P { get; set; } = new();
    [BindProperty] public PasswordForm Pw { get; set; } = new();

    public void OnGet() => Fill();
    void Fill()
    {
        var me = C.Me;
        P = new ProfileForm { First = me.first_name, Last = me.last_name, Country = C.Cat.CountryIndex(me.Country), Tz = me.TimeZone ?? "Asia/Amman", Bio = me.Bio };
    }

    public async Task<IActionResult> OnPostSaveAsync()
    {
        var country = C.Cat.Countries[Math.Clamp(P.Country, 0, C.Cat.Countries.Count - 1)].En;
        if (await Try(() => accounts.UpdateProfileAsync(C.D.MeId, new ProfileInput(P.First, P.Last, country, P.Tz, P.Bio)), C.T("profile_saved"), "first")) return Redirect("/profile");
        return Page();
    }

    public async Task<IActionResult> OnPostPasswordAsync()
    {
        Fill();
        if (string.IsNullOrEmpty(Pw.Current)) Errors["current"] = C.T("err_required");
        else if (Pw.Next != Pw.Confirm) Errors["confirm"] = C.T("err_pw_match");
        if (Errors.Count == 0 && await Try(() => accounts.ChangePasswordAsync(C.D.MeId, Pw.Current, Pw.Next), C.T("pw_changed"), "current")) return Redirect("/profile");
        return Page();
    }
}
