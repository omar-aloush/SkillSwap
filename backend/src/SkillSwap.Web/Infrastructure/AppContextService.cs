using System.Globalization;
using System.Security.Claims;
using SkillSwap.Domain;
using SkillSwap.Services;

namespace SkillSwap.Web.Infrastructure;

/// <summary>
/// Per-request context: language, theme, the signed-in member's data and their time zone,
/// plus translation, plural and date helpers used by every page.
/// </summary>
public sealed class AppContextService(IHttpContextAccessor http, Catalog cat, AccountService accounts, TimeProvider clock)
{
    static readonly CultureInfo En = CultureInfo.GetCultureInfo("en-US"), ArCulture = CultureInfo.GetCultureInfo("ar-EG");
    HttpContext Http => http.HttpContext!;

    public string Lang => Http.Request.Cookies["ss_lang"] == "ar" ? "ar" : "en";
    public bool Ar => Lang == "ar";
    public string Theme => Http.Request.Cookies["ss_theme"] == "dark" ? "dark" : "light";
    public CultureInfo Culture => Ar ? ArCulture : En;
    public Catalog Cat => cat;
    public DateTime Now => clock.GetUtcNow().UtcDateTime;

    AppData? data;
    public AppData D => data ?? throw new InvalidOperationException("Not signed in");
    public bool SignedIn => data is not null;
    public UserRow Me => D.Me;
    public bool IsAdmin => data?.Me.Role == "Admin";
    public TimeZoneInfo Tz { get; private set; } = TimeZoneInfo.Utc;

    /// <summary>Loads the signed-in member's data. False when the account no longer exists.</summary>
    public async Task<bool> LoadAsync()
    {
        if (!int.TryParse(Http.User.FindFirstValue("sub"), out var id)) return false;
        data = new AppData(await accounts.BootstrapAsync(id));
        if (data.MeOrNull is null) { data = null; return false; }
        Tz = Zones.Find(data.Me.TimeZone);
        return true;
    }

    // ---- saved teachers (a display preference, kept in a cookie) ----
    public IReadOnlyList<int> Saved => (Http.Request.Cookies["ss_saved"] ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries)
        .Select(x => int.TryParse(x, out var n) ? n : 0).Where(n => n > 0).Distinct().ToList();

    // ---- text ----
    public string T(string key, params (string Name, object Value)[] args)
    {
        var s = cat.Strings.TryGetValue(key, out var v) ? v[Ar ? 1 : 0] : key;
        foreach (var (n, val) in args) s = s.Replace("{" + n + "}", val is double or int or decimal ? Nf(Convert.ToDouble(val)) : val?.ToString());
        return s;
    }
    public bool Has(string key) => cat.Strings.ContainsKey(key);
    /// <summary>Translates an error code from the services or stored procedures.</summary>
    public string Err(string code) => code == "not_enough" ? T("not_enough_api") : Has(code) ? T(code) : T("server_error");
    public string L(string en, string ar) => Ar ? ar : en;
    public string L(Pair p) => Ar ? p.Ar : p.En;
    public string L(Cat c) => Ar ? c.Ar : c.En;
    public string L(SkillInfo s) => Ar ? s.Ar : s.En;
    public string Desc(SkillInfo s) => Ar ? s.DescAr : s.DescEn;
    public string Nf(double n) => n.ToString(n % 1 == 0 ? "#,##0" : "#,##0.##", CultureInfo.InvariantCulture);
    public string Rating(double avg) => avg > 0 ? avg.ToString("0.0", CultureInfo.InvariantCulture) : "–";

    /// <summary>English singular/plural; Arabic singular, dual, 3-10 and 11+ forms.</summary>
    public string Pl(double n, string key)
    {
        var p = cat.Plurals[key];
        if (!Ar) return $"{Nf(n)} {(n == 1 ? p[0][0] : p[0][1])}";
        if (n == 1) return p[1][0];
        if (n == 2) return p[1][1];
        var m = n % 100;
        return $"{Nf(n)} {(n % 1 == 0 && m >= 3 && m <= 10 ? p[1][2] : p[1][3])}";
    }

    // ---- people ----
    public string FullName(UserRow u) => $"{u.first_name} {u.last_name}";
    public string Name(UserRow? u)
    {
        if (u is null) return "—";
        var en = FullName(u);
        if (!Ar) return en;
        var s = cat.SeedFor(u.Email, en);
        return s is not null && s.En == en ? s.Ar : en;
    }
    public string First(UserRow? u) => Name(u).Split(' ')[0];
    public string Head(UserRow u) => Ar ? cat.HeadAr(u.Bio) : u.Bio ?? "";
    public string ReviewText(ReviewRow v) => Ar ? cat.ReviewAr(v.ReviewText) : v.ReviewText ?? "";
    public string Country(string? en) => L(cat.Countries[cat.CountryIndex(en)]);
    public int[] LangsOf(UserRow u) => cat.SeedFor(u.Email, FullName(u))?.Langs ?? [0, 1];
    public int SinceOf(UserRow u) => cat.SeedFor(u.Email, FullName(u))?.Since ?? Now.Year;
    public string Evidence(string? e) => string.IsNullOrEmpty(e) ? "" : Has("ev_" + e) ? T("ev_" + e) : e;
    public int Years(OfferRow o) => int.TryParse(new string((o.Experience ?? "").TakeWhile(char.IsDigit).ToArray()), out var y) ? y : 0;
    public string Exp(int years) => Ar ? $"خبرة {Pl(years, "years")}" : $"{Pl(years, "years")} of experience";

    // ---- dates (stored in UTC, shown in the member's time zone) ----
    public DateTime Local(DateTime utc) => TimeZoneInfo.ConvertTimeFromUtc(DateTime.SpecifyKind(utc, DateTimeKind.Utc), Tz);
    public DateOnly Today => DateOnly.FromDateTime(Local(Now));
    public string F(DateTime utc, string enFormat, string? arFormat = null) => Local(utc).ToString(Ar ? arFormat ?? enFormat : enFormat, Culture);
    public string Fd(DateOnly d, string enFormat, string? arFormat = null) => d.ToDateTime(TimeOnly.MinValue).ToString(Ar ? arFormat ?? enFormat : enFormat, Culture);
    public string Tm(DateTime utc) => F(utc, "h:mm tt");
    public string DLong(DateTime utc) => F(utc, "dddd, MMMM d", "dddd d MMMM");
    public string DateShort(DateTime utc) => F(utc, "MMM d, yyyy", "d MMMM yyyy");
    public string Hour(int h) => new DateTime(2024, 1, 7, h % 24, 0, 0).ToString("h:mm tt", Culture);
    public string DayName(int d) => new DateTime(2024, 1, 7).AddDays(d).ToString("ddd", Culture);
    public string Ago(DateTime utc)
    {
        var days = Today.DayNumber - DateOnly.FromDateTime(Local(utc)).DayNumber;
        return days switch { 0 => T("today"), 1 => T("yesterday"), -1 => T("tomorrow"), > 1 => T("days_ago", ("n", days)), _ => DLong(utc) };
    }
    public string TzLabel => Tz.Id;

    // ---- notification text ----
    public string NotifText(NotificationRow n)
    {
        var r = n.RequestID is int rid ? D.Request(rid) : null;
        var v = n.ReviewID is int vid ? D.Reviews.FirstOrDefault(x => x.ReviewID == vid) : null;
        string Skill(RequestRow q) => D.Offer(q.UserSkillID) is { } o ? L(cat.Skill(o.SkillID)) : "";
        return n.NotificationType switch
        {
            "request" when r is not null => T("n_req", ("name", First(D.User(r.RequesterID))), ("skill", Skill(r))),
            "accepted" when r is not null => T("n_acc", ("name", First(D.User(r.ReceiverID))), ("skill", Skill(r))),
            "declined" when r is not null => T("n_dec", ("name", First(D.User(r.ReceiverID))), ("skill", Skill(r))),
            "review" when v is not null => T("n_review", ("name", First(D.User(v.ReviewerID))), ("n", (int)v.Rating)),
            "admin" => T("n_admin"),
            "password" => T("n_password"),
            _ => T("n_done"),
        };
    }
    public string NotifIcon(NotificationRow n) => n.NotificationType switch { "request" => "swap", "review" => "star", "password" => "lock", _ => "check" };
    public string NotifLink(NotificationRow n) => n.NotificationType switch
    {
        "request" => "/teaching", "admin" => "/wallet", "password" => "/profile", "review" => $"/teacher/{D.MeId}", _ => "/learning",
    };
}
