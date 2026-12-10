using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.AspNetCore.Mvc.RazorPages;
using SkillSwap.Domain;

namespace SkillSwap.Web.Infrastructure;

/// <summary>
/// Base class for every page: loads the signed-in member's data before the handler runs, and turns
/// business-rule failures (AppException) into translated messages next to the right form field.
/// </summary>
public abstract class AppPage : PageModel
{
    public AppContextService C => HttpContext.RequestServices.GetRequiredService<AppContextService>();
    public Dictionary<string, string> Errors { get; } = new();
    public string? Err(string field) => Errors.GetValueOrDefault(field);
    public string Bad(string field) => Errors.ContainsKey(field) ? "bad" : "";

    public override async Task OnPageHandlerExecutionAsync(PageHandlerExecutingContext ctx, PageHandlerExecutionDelegate next)
    {
        if (User.Identity?.IsAuthenticated == true && !await C.LoadAsync())
        {
            await HttpContext.SignOutAsync();
            ctx.Result = Redirect("/signin");
            return;
        }
        await next();
    }

    protected void Flash(string message) => TempData["snack"] = message;

    /// <summary>Runs a service call. On a rule failure the message goes to the field it belongs to, or to the snackbar.</summary>
    protected async Task<bool> Try(Func<Task> work, string? success = null, string? fallbackField = null)
    {
        try { await work(); if (success is not null) Flash(success); return true; }
        catch (AppException e)
        {
            var m = C.Err(e.Code);
            if ((e.Field ?? fallbackField) is { } f) Errors[f] = m; else Flash(m);
            return false;
        }
    }

    /// <summary>Post/Redirect/Get: return to a local URL only.</summary>
    protected IActionResult Back(string? url, string fallback) => LocalRedirect(url is { Length: > 0 } && Url.IsLocalUrl(url) ? url : fallback);
}
