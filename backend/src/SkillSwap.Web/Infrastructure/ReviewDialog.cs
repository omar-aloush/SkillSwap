using SkillSwap.Domain;

namespace SkillSwap.Web.Infrastructure;

/// <summary>Model of the shared "write a review" dialog used on My learning and Teaching.</summary>
public sealed record ReviewDialog(RequestRow Request, string CloseUrl, string? Error);
