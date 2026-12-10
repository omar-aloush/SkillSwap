using Microsoft.AspNetCore.Html;

namespace SkillSwap.Web.Infrastructure;

/// <summary>Data for the CSS bar charts on the Reports page.</summary>
public sealed record BarSeries(string Label, string Color);
public sealed record BarRow(string Month, int[] Values);
public sealed record BarChart(IReadOnlyList<BarSeries> Series, IReadOnlyList<BarRow> Rows);
public sealed record HBar(IHtmlContent Label, int Value);
public sealed record HBarList(IReadOnlyList<HBar> Items, string Color = "var(--brand)");
