using System.Security.Claims;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Sign in and create an account. Passwords are checked against PBKDF2 hashes in the [User] table.</summary>
public sealed class SignInModel(AccountService accounts) : AppPage
{
    public sealed class RegisterForm
    {
        public string? First { get; set; } public string? Last { get; set; } public string? Email { get; set; }
        public string? Password { get; set; } public int Country { get; set; } public string Tz { get; set; } = "Asia/Amman"; public string? Bio { get; set; }
    }
    [BindProperty(SupportsGet = true)] public string? Mode { get; set; }
    [BindProperty(SupportsGet = true)] public string? Email { get; set; }
    [BindProperty] public string? Password { get; set; }
    [BindProperty] public RegisterForm R { get; set; } = new();
    public IEnumerable<SeedUser> Demo => new[] { 0, 1, 4, 9 }.Select(i => C.Cat.SeedUsers.ToList()[i]);

    public IActionResult OnGet() => User.Identity?.IsAuthenticated == true ? Redirect("/") : Page();

    public async Task<IActionResult> OnPostSignInAsync()
    {
        LoginResult? r = null;
        if (await Try(async () => r = await accounts.LoginAsync(Email, Password), fallbackField: "login")) { await SignIn(r!); return Redirect("/"); }
        return Page();
    }

    public async Task<IActionResult> OnPostRegisterAsync()
    {
        Mode = "up";
        var country = C.Cat.Countries[Math.Clamp(R.Country, 0, C.Cat.Countries.Count - 1)].En;
        LoginResult? r = null;
        if (await Try(async () => r = await accounts.RegisterAsync(new RegisterInput(R.First, R.Last, R.Email, R.Password, country, R.Tz, R.Bio)), fallbackField: "email"))
        { await SignIn(r!); return Redirect("/"); }
        return Page();
    }

    Task SignIn(LoginResult r) => HttpContext.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity(
        [new Claim("sub", r.UserId.ToString()), new Claim("role", r.Role)], CookieAuthenticationDefaults.AuthenticationScheme, "sub", "role")));
}
