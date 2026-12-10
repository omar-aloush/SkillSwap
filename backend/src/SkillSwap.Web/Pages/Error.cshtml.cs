using Microsoft.AspNetCore.Mvc;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

[IgnoreAntiforgeryToken]
public sealed class ErrorModel : AppPage
{
    public bool Missing { get; private set; }
    public void OnGet(int? code) => Missing = code == 404;
    public void OnPost(int? code) => Missing = code == 404;
}
