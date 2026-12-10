using Microsoft.AspNetCore.Authentication.Cookies;
using SkillSwap.Data;
using SkillSwap.Domain;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

var builder = WebApplication.CreateBuilder(args);
var conn = builder.Configuration.GetConnectionString("SkillSwap") ?? throw new InvalidOperationException("ConnectionStrings:SkillSwap is missing");

// Layers: Razor Pages (this project) -> Services (rules, validation) -> Data (stored procedures) -> SQL Server
builder.Services.AddSingleton(new Db(conn));
builder.Services.AddScoped<IAccountRepository, AccountRepository>();
builder.Services.AddScoped<IExchangeRepository, ExchangeRepository>();
builder.Services.AddScoped<ITeachingRepository, TeachingRepository>();
builder.Services.AddScoped<IReportRepository, ReportRepository>();
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<ExchangeService>();
builder.Services.AddScoped<TeachingService>();
builder.Services.AddScoped<ReportService>();
builder.Services.AddSingleton(TimeProvider.System);

// Bilingual catalogue, strings and per-request context (signed-in user, language, theme, time zone)
builder.Services.AddSingleton<Catalog>();
builder.Services.AddScoped<AppContextService>();
builder.Services.AddScoped<Ui>();
builder.Services.AddHttpContextAccessor();
// Write Arabic text as-is instead of numeric character references
builder.Services.Configure<Microsoft.Extensions.WebEncoders.WebEncoderOptions>(o => o.TextEncoderSettings = new System.Text.Encodings.Web.TextEncoderSettings(System.Text.Unicode.UnicodeRanges.All));

builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
{
    o.LoginPath = "/signin";
    o.LogoutPath = "/act/signout";
    o.Cookie.Name = "skillswap.auth";
    o.Cookie.HttpOnly = true;
    o.Cookie.SameSite = SameSiteMode.Lax;
    o.Cookie.SecurePolicy = CookieSecurePolicy.SameAsRequest;
    o.ExpireTimeSpan = TimeSpan.FromDays(7);
    o.SlidingExpiration = true;
});
builder.Services.AddAuthorization();
builder.Services.AddRazorPages(o =>
{
    o.Conventions.AuthorizeFolder("/");
    o.Conventions.AllowAnonymousToPage("/SignIn");
    o.Conventions.AllowAnonymousToPage("/Error");
});

var app = builder.Build();
if (!app.Environment.IsDevelopment()) { app.UseExceptionHandler("/Error"); app.UseHsts(); }
app.UseStatusCodePagesWithReExecute("/Error", "?code={0}");
app.UseStaticFiles();
app.UseRouting();
app.UseAuthentication();
app.UseAuthorization();

// Language and theme are display preferences kept in a cookie (no data changes, so a plain link is enough)
app.MapGet("/prefs/{name:regex(^(lang|theme)$)}/{value:regex(^(en|ar|light|dark)$)}", (string name, string value, string? r, HttpContext ctx) =>
{
    ctx.Response.Cookies.Append($"ss_{name}", value, new CookieOptions { MaxAge = TimeSpan.FromDays(365), SameSite = SameSiteMode.Lax, HttpOnly = true });
    return Results.LocalRedirect(r is { Length: > 0 } && r.StartsWith('/') && !r.StartsWith("//") ? r : "/");
}).AllowAnonymous();

app.MapRazorPages();
app.Run();

public partial class Program;
