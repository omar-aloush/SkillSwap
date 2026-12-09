using System.Text.RegularExpressions;

namespace SkillSwap.Domain;

/// <summary>Input validation rules shared by every service. Each check throws an <see cref="AppException"/>.</summary>
public static partial class Rules
{
    public static readonly string[] Levels = ["Beginner", "Intermediate", "Advanced", "Expert"];
    public static readonly string[] Days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    public const int SignUpBonus = 30;

    [GeneratedRegex(@"^[A-Za-z\u0600-\u06FF' -]{2,50}$")] private static partial Regex NameRx();
    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")] private static partial Regex EmailRx();

    public static string Name(string? v, string field)
    {
        var s = (v ?? "").Trim();
        if (!NameRx().IsMatch(s)) throw new AppException("err_name", field: field);
        return s;
    }
    public static string Email(string? v)
    {
        var s = (v ?? "").Trim().ToLowerInvariant();
        if (s.Length > 255 || !EmailRx().IsMatch(s)) throw new AppException("err_email", field: "email");
        return s;
    }
    public static void Password(string? v, string field = "password")
    {
        if (v is null || v.Length < 8 || v.Length > 128 || !v.Any(char.IsDigit) || !v.Any(char.IsLetter)) throw new AppException("err_pw", field: field);
    }
    public static string? Text(string? v, int max, string code, string field)
    {
        var s = v?.Trim();
        if (s is { Length: > 0 } && s.Length > max) throw new AppException(code, field: field);
        return string.IsNullOrEmpty(s) ? null : s;
    }
    public static string Required(string? v, int max, string field)
    {
        var s = (v ?? "").Trim();
        if (s.Length == 0 || s.Length > max) throw new AppException("err_required", field: field);
        return s;
    }
    public static string Level(string? v) => Levels.Contains(v) ? v! : throw new AppException("err_level", field: "level");
    public static int Price(int v) => v is >= 1 and <= 20 ? v : throw new AppException("err_price", field: "price");
    public static int Years(int v) => v is >= 0 and <= 60 ? v : throw new AppException("err_years", field: "years");
    public static byte Rating(int v) => v is >= 1 and <= 5 ? (byte)v : throw new AppException("err_rating", field: "stars");
    public static string Day(int v) => v is >= 0 and <= 6 ? Days[v] : throw new AppException("err_day", field: "day");
    public static void Hours(int start, int end)
    {
        if (start is < 0 or > 23 || end is < 1 or > 24) throw new AppException("err_hour");
        if (end <= start) throw new AppException("err_slot_order");
    }
    public static int Amount(int v) => v != 0 ? v : throw new AppException("err_amount", field: "amount");
    public static int Direction(int v) => v is -1 or 1 ? v : throw new AppException("err_direction");
}
