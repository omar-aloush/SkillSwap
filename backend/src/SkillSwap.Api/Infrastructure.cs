using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.IdentityModel.Tokens;
using SkillSwap.Domain;

namespace SkillSwap.Api;

/// <summary>Issues signed JWT access tokens (7 days) carrying the user id and role.</summary>
public sealed class TokenService(string key)
{
    public const string Issuer = "skillswap";
    public string Create(int userId, string role)
    {
        var creds = new SigningCredentials(new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key)), SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(Issuer, Issuer, [new Claim("sub", userId.ToString()), new Claim("role", role)], expires: DateTime.UtcNow.AddDays(7), signingCredentials: creds);
        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}

public static class UserExtensions
{
    public static int Id(this ClaimsPrincipal u) => int.Parse(u.FindFirstValue("sub") ?? throw new AppException("unauthorized", 401));
    public static string Role(this ClaimsPrincipal u) => u.FindFirstValue("role") ?? "Member";
}

/// <summary>Turns business-rule failures into JSON: { "code": "booked", "field": null }.</summary>
public sealed class AppExceptionHandler(ILogger<AppExceptionHandler> log) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, code, field) = ex switch
        {
            AppException a => (a.Status, a.Code, a.Field),
            BadHttpRequestException or JsonException => (400, "bad_request", (string?)null),
            _ => (500, "server_error", (string?)null),
        };
        if (status == 500) log.LogError(ex, "Unhandled error");
        ctx.Response.StatusCode = status;
        await ctx.Response.WriteAsJsonAsync(new { code, field }, ct);
        return true;
    }
}

/// <summary>The database stores UTC without a time zone; always send it to the browser with a trailing Z.</summary>
public sealed class UtcDateTimeConverter : JsonConverter<DateTime>
{
    public override DateTime Read(ref Utf8JsonReader r, Type t, JsonSerializerOptions o) => r.GetDateTime().ToUniversalTime();
    public override void Write(Utf8JsonWriter w, DateTime v, JsonSerializerOptions o) =>
        w.WriteStringValue(DateTime.SpecifyKind(v, v.Kind == DateTimeKind.Local ? DateTimeKind.Local : DateTimeKind.Utc).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ"));
}
