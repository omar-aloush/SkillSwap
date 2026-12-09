namespace SkillSwap.Domain;

/// <summary>
/// A business-rule or validation failure. <see cref="Code"/> is a short, stable key (for example "booked")
/// that the web app translates into English or Arabic.
/// </summary>
public sealed class AppException(string code, int status = 400, string? field = null) : Exception(code)
{
    public string Code { get; } = code;
    public int Status { get; } = status;
    public string? Field { get; } = field;
    public static AppException NotFound() => new("not_found", 404);
    public static AppException Forbidden(string code = "forbidden") => new(code, 403);
}
