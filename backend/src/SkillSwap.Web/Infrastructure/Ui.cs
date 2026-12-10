using System.Text;
using System.Text.Encodings.Web;
using System.Text.Unicode;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Html;
using SkillSwap.Domain;

namespace SkillSwap.Web.Infrastructure;

/// <summary>
/// Small HTML building blocks shared by the pages (icons, avatars, credit amounts, ratings, cards).
/// Every piece of text is HTML-encoded. Missing artwork falls back to built-in SVG art.
/// </summary>
public sealed class Ui(AppContextService c, Catalog cat, IAntiforgery antiforgery, IHttpContextAccessor http)
{
    public static readonly HtmlEncoder Encoder = HtmlEncoder.Create(UnicodeRanges.All);
    static readonly string[] Colors = ["#1a73e8", "#188038", "#e37400", "#a142f4", "#d93025", "#12a4af", "#c5221f", "#0b8043", "#9334e6", "#e8710a", "#1967d2", "#b31412", "#137333", "#a50e0e"];
    int ids;
    static string H(string? s) => Encoder.Encode(s ?? "");
    static HtmlString Html(string s) => new(s);
    public bool Has(string asset) => cat.Assets.Contains(asset);
    public static string Src(string asset) => "/assets/" + asset;
    static string Img(string asset, string cls = "", string alt = "", string style = "") =>
        $"<img class=\"{cls}\" src=\"{Src(asset)}\" alt=\"{H(alt)}\" draggable=\"false\"{(style.Length > 0 ? $" style=\"{style}\"" : "")} />";

    public HtmlString Icon(string n, string cls = "") =>
        Html($"<svg class=\"i {cls}\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"{cat.Icons.GetValueOrDefault(n, cat.Icons["star"])}\" /></svg>");
    public HtmlString Coin() => Html("<svg class=\"i coin\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"10\" fill=\"#f6b400\" /><circle cx=\"12\" cy=\"12\" r=\"6.5\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".75\" stroke-width=\"1.8\" /></svg>");
    public HtmlString Mark(int? size = null)
    {
        var id = ++ids; var st = size is int s ? $" style=\"width:{s}px;height:{s}px\"" : "";
        return Html($"<svg class=\"mark\" viewBox=\"0 0 40 40\" aria-hidden=\"true\"{st}><defs><linearGradient id=\"mg{id}\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5b9bff\" /><stop offset=\".55\" stop-color=\"#1f6bf0\" /><stop offset=\"1\" stop-color=\"#0a3fb0\" /></linearGradient>"
            + $"<linearGradient id=\"mh{id}\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".55\" /><stop offset=\"1\" stop-color=\"#fff\" stop-opacity=\"0\" /></linearGradient></defs>"
            + $"<rect x=\"1\" y=\"3\" width=\"38\" height=\"36\" rx=\"11\" fill=\"#062e6f\" opacity=\".45\" /><rect x=\"1\" y=\"1\" width=\"38\" height=\"36\" rx=\"11\" fill=\"url(#mg{id})\" /><rect x=\"4\" y=\"3\" width=\"32\" height=\"13\" rx=\"7\" fill=\"url(#mh{id})\" />"
            + "<path d=\"M10 16h17l-4.2-4.2M30 23H13l4.2 4.2\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><circle cx=\"33\" cy=\"7\" r=\"5\" fill=\"#f6b400\" stroke=\"#fff\" stroke-width=\"1.8\" /></svg>");
    }
    public HtmlString Brand() => Has("logo-wordmark.png") ? Html(Img("logo-wordmark.png", "wordmark", "SkillSwap")) : Html($"{Mark()}<span>SkillSwap</span>");
    public HtmlString AppIcon(int size) => Has("logo-3d.png") ? Html(Img("logo-3d.png", "", "", $"width:{size}px;height:{size}px;object-fit:contain")) : Mark(size);
    public HtmlString Coin3D(int size = 64)
    {
        if (Has("coin-3d.png")) return Html(Img("coin-3d.png", "coin3d", "", $"width:{size}px;height:{size}px;object-fit:contain"));
        var id = ++ids;
        return Html($"<svg class=\"coin3d\" width=\"{size}\" height=\"{size}\" viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><linearGradient id=\"ca{id}\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#ffe9a0\" /><stop offset=\".45\" stop-color=\"#f6b400\" /><stop offset=\"1\" stop-color=\"#c47a00\" /></linearGradient><linearGradient id=\"cb{id}\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#d48a00\" /><stop offset=\"1\" stop-color=\"#8f5400\" /></linearGradient></defs>"
            + $"<ellipse cx=\"32\" cy=\"39\" rx=\"27\" ry=\"19\" fill=\"url(#cb{id})\" /><ellipse cx=\"32\" cy=\"32\" rx=\"27\" ry=\"19\" fill=\"url(#ca{id})\" /><ellipse cx=\"32\" cy=\"32\" rx=\"19\" ry=\"13\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"2\" />"
            + "<path d=\"M24 29.5h13l-3-3M40 34.5H27l3 3\" fill=\"none\" stroke=\"#8f5400\" stroke-opacity=\".6\" stroke-width=\"2.4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><ellipse cx=\"22\" cy=\"24\" rx=\"8\" ry=\"3\" fill=\"#fff\" opacity=\".5\" /></svg>");
    }
    public HtmlString Orb(int size = 100, string a = "#c4dbff", string b = "#4c8df6")
    {
        var id = ++ids;
        return Html($"<svg class=\"orb\" width=\"{size}\" height=\"{size}\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><defs><radialGradient id=\"o{id}\" cx=\".32\" cy=\".28\" r=\".8\"><stop offset=\"0\" stop-color=\"#fff\" stop-opacity=\".95\" /><stop offset=\".22\" stop-color=\"{a}\" /><stop offset=\".85\" stop-color=\"{b}\" /><stop offset=\"1\" stop-color=\"{b}\" /></radialGradient></defs><circle cx=\"50\" cy=\"48\" r=\"44\" fill=\"url(#o{id})\" /><ellipse cx=\"36\" cy=\"28\" rx=\"13\" ry=\"7\" fill=\"#fff\" opacity=\".35\" transform=\"rotate(-30 36 28)\" /></svg>");
    }
    public static HtmlString Cube(int h, int size) => Html($"<svg width=\"{size}\" height=\"{size}\" viewBox=\"0 0 100 100\" aria-hidden=\"true\"><path d=\"M50 8 90 30 50 52 10 30z\" fill=\"hsl({h} 95% 80%)\" /><path d=\"M10 30 50 52v40L10 70z\" fill=\"hsl({h} 72% 58%)\" /><path d=\"M90 30 50 52v40l40-22z\" fill=\"hsl({h} 75% 44%)\" /></svg>");
    public HtmlString Cat3D(Cat k, string cls = "") => Has($"cat-{k.Slug}.png")
        ? Html($"<span class=\"ic3 img {cls}\" style=\"--h:{k.H}\">{Img($"cat-{k.Slug}.png")}</span>")
        : Html($"<span class=\"ic3 {cls}\" style=\"--h:{k.H}\">{Icon(k.Icon)}</span>");
    public HtmlString SkillCover(SkillInfo s) => Has($"covers/{s.Slug}.png") ? Html(Img($"covers/{s.Slug}.png", "photo"))
        : Html($"{Icon(cat.Cat(s.Cat).Icon, "big")}{Cat3D(cat.Cat(s.Cat), "lg")}");
    public HtmlString Thumb(SkillInfo s, bool lg = false) => Has($"covers/{s.Slug}.png")
        ? Html($"<span class=\"thumb {(lg ? "lg" : "")}\">{Img($"covers/{s.Slug}.png", "photo")}</span>")
        : Html($"<span class=\"cic sm\" style=\"--h:{cat.Cat(s.Cat).H}\">{Icon(cat.Cat(s.Cat).Icon)}</span>");

    public HtmlString Avatar(UserRow? u, int size = 32)
    {
        if (u is null) return Html("");
        var idx = u.UserID - 1; var img = $"avatars/{idx}.png";
        var seed = cat.SeedFor(u.Email, c.FullName(u)) is { } s && s.En == c.FullName(u);
        var initials = string.Concat(c.FullName(u).Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(x => x[0]));
        var inner = seed && Has(img) ? Img(img) : H(initials[..Math.Min(2, initials.Length)].ToUpperInvariant());
        return Html($"<span class=\"avatar\" style=\"width:{size}px;height:{size}px;font-size:{Math.Round(size * 0.38)}px;background:{Colors[Math.Abs(idx) % Colors.Length]}\" aria-hidden=\"true\">{inner}</span>");
    }
    public HtmlString Credit(int n) => Html($"<span class=\"cr\">{Coin()}{c.Nf(n)}</span>");
    public HtmlString Stars(double avg, int? n = null) =>
        Html($"<span class=\"rt\">{Icon("star")}<b>{c.Rating(avg)}</b>{(n is int k ? $"<span>({c.Nf(k)})</span>" : "")}</span>");
    public HtmlString Stars(int uid) { var (a, n) = c.D.Rating(uid); return Stars(a, n); }
    public HtmlString RvStars(int n) => Html($"<span class=\"rvs\" aria-label=\"{n}/5\">{string.Concat(Enumerable.Range(1, 5).Select(i => Icon("star", i <= n ? "" : "off").Value))}</span>");
    public HtmlString Status(string s) => Html($"<span class=\"status s-{H(s)}\">{H(c.T("st_" + s))}</span>");
    public HtmlString DBox(DateTime utc) => Html($"<div class=\"dbox\"><span>{H(c.F(utc, "MMM"))}</span><b>{H(c.F(utc, "%d"))}</b><i>{H(c.F(utc, "ddd"))}</i></div>");
    public HtmlString Empty(string title, string text, string icon = "event", IHtmlContent? action = null)
    {
        var art = Has("empty-state.png") ? $"<div class=\"ei img\">{Img("empty-state.png")}</div>" : $"<div class=\"ei\">{Icon(icon)}</div>";
        var sb = new StringWriter(); action?.WriteTo(sb, Encoder);
        return Html($"<div class=\"empty\">{art}<h3>{H(title)}</h3><p>{H(text)}</p>{sb}</div>");
    }
    public HtmlString Crumbs(params (string Label, string? Href)[] items)
    {
        var sb = new StringBuilder("<nav class=\"crumbs\" aria-label=\"Breadcrumb\">");
        for (var i = 0; i < items.Length; i++)
            sb.Append(i < items.Length - 1 ? $"<a href=\"{items[i].Href}\">{H(items[i].Label)}</a>{Icon("chev", "flip")}" : $"<span aria-current=\"page\">{H(items[i].Label)}</span>");
        return Html(sb.Append("</nav>").ToString());
    }
    public HtmlString Csrf() => Html($"<input type=\"hidden\" name=\"__RequestVerificationToken\" value=\"{H(antiforgery.GetAndStoreTokens(http.HttpContext!).RequestToken)}\" />");
    public string Here => http.HttpContext!.Request.Path + http.HttpContext!.Request.QueryString;

    /// <summary>Marketplace card for one teaching offer, with the save-teacher heart.</summary>
    public HtmlString OfferCard(OfferRow o)
    {
        var u = c.D.User(o.UserID)!; var s = cat.Skill(o.SkillID); var k = cat.Cat(s.Cat); var saved = c.Saved.Contains(u.UserID);
        var (avg, n) = c.D.Rating(u.UserID);
        return Html($"<article class=\"ocard\"><a class=\"ocard-a\" href=\"/teacher/{u.UserID}?o={o.UserSkillID}\" aria-label=\"{H(c.L(s))}, {H(c.Name(u))}\">"
            + $"<div class=\"cover {(Has($"covers/{s.Slug}.png") ? "has-photo" : "")}\" style=\"--h:{k.H}\">{SkillCover(s)}<span class=\"lvl\">{H(c.T("lv_" + o.ProficiencyLevel))}</span></div>"
            + $"<div class=\"ob\"><div class=\"who\">{Avatar(u, 26)}<span>{H(c.Name(u))}</span>{Icon("verified", "vf")}</div><h3>{H(c.L(s))}</h3>"
            + $"<div class=\"meta\">{Stars(avg, n)}<span class=\"dot\"></span><span>{H(c.Country(u.Country))}</span></div>"
            + $"<div class=\"of\"><span class=\"muted\">{H(c.T("from"))}</span>{Credit(o.RequiredCredits)}<span class=\"muted\">{H(c.T("per_session"))}</span></div></div></a>"
            + $"<form class=\"favf\" method=\"post\" action=\"/act/save\">{Csrf()}<input type=\"hidden\" name=\"id\" value=\"{u.UserID}\" /><input type=\"hidden\" name=\"r\" value=\"{H(Here)}\" />"
            + $"<button class=\"fav {(saved ? "on" : "")}\" aria-label=\"{H(c.T("save_teacher"))}\" aria-pressed=\"{(saved ? "true" : "false")}\">{Icon(saved ? "fav" : "favo")}</button></form></article>");
    }
}
