using Microsoft.AspNetCore.Mvc;
using SkillSwap.Domain;
using SkillSwap.Services;
using SkillSwap.Web.Infrastructure;

namespace SkillSwap.Web.Pages;

/// <summary>Statistical reports: every member's own activity (sp_ReportMember) and, for admins, the platform overview (sp_ReportAdmin).</summary>
public sealed class ReportsModel(ReportService reports) : AppPage
{
    [BindProperty(SupportsGet = true)] public string? Tab { get; set; }
    public bool Platform => C.IsAdmin && Tab == "platform";
    public MemberReport? Mine { get; private set; }
    public AdminReport? All { get; private set; }

    public async Task OnGetAsync()
    {
        if (Platform) All = await reports.AdminAsync(C.D.MeId, C.Me.Role);
        else Mine = await reports.MemberAsync(C.D.MeId);
    }
}
