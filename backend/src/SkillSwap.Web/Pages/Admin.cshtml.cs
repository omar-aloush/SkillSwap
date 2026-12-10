using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Administrators: all members and balances, credit adjustments, and creating other administrators.</summary>
public sealed class AdminModel(AccountService accounts) : AppPage
{
    public sealed class AdminForm { public string? First { get; set; } public string? Last { get; set; } public string? Email { get; set; } public string? Password { get; set; } public int Country { get; set; } }
    [BindProperty(SupportsGet = true, Name = "adjust")] public int? AdjustUser { get; set; }
    [BindProperty(SupportsGet = true)] public bool Add { get; set; }
    [BindProperty] public AdminForm A { get; set; } = new();
    [BindProperty] public string? Amount { get; set; }
    [BindProperty] public string? Reason { get; set; }

    public override async Task OnPageHandlerExecutionAsync(PageHandlerExecutingContext ctx, PageHandlerExecutionDelegate next) =>
        await base.OnPageHandlerExecutionAsync(ctx, async () =>
        {
            if (!C.IsAdmin) { ctx.Result = Redirect("/"); return null!; }   // members never see this page
            return await next();
        });

    public void OnGet() { }

    public async Task<IActionResult> OnPostAdjustAsync(int uid)
    {
        if (!int.TryParse(Amount, out var n)) { Errors["amount"] = C.T("err_amount"); AdjustUser = uid; return Page(); }
        if (await Try(() => accounts.AdjustAsync(C.D.MeId, C.Me.Role, uid, n, Reason), C.T("adjusted"), "amount")) return Redirect("/admin");
        AdjustUser = uid; return Page();
    }

    public async Task<IActionResult> OnPostCreateAdminAsync()
    {
        var c = C.Cat.Countries[Math.Clamp(A.Country, 0, C.Cat.Countries.Count - 1)].En; var tz = C.Cat.TimeZones[Math.Clamp(A.Country, 0, C.Cat.TimeZones.Count - 1)];
        if (await Try(() => accounts.CreateAdminAsync(C.D.MeId, C.Me.Role, new RegisterInput(A.First, A.Last, A.Email, A.Password, c, tz, null)), C.T("admin_created", ("name", $"{A.First?.Trim()} {A.Last?.Trim()}")), "email"))
            return Redirect("/admin");
        Add = true; return Page();
    }
}
