using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using SkillSwap.Api;
using SkillSwap.Data;
using SkillSwap.Domain;
using SkillSwap.Services;

var builder = WebApplication.CreateBuilder(args);
var cfg = builder.Configuration;
var conn = cfg.GetConnectionString("SkillSwap") ?? throw new InvalidOperationException("ConnectionStrings:SkillSwap is missing");
var jwtKey = cfg["Jwt:Key"] is { Length: >= 32 } k ? k : throw new InvalidOperationException("Jwt:Key must be at least 32 characters");

// Layers: Api (controllers) -> Services (business rules, validation) -> Data (SQL Server, stored procedures)
builder.Services.AddSingleton(new Db(conn));
builder.Services.AddScoped<IAccountRepository, AccountRepository>();
builder.Services.AddScoped<IExchangeRepository, ExchangeRepository>();
builder.Services.AddScoped<ITeachingRepository, TeachingRepository>();
builder.Services.AddScoped<IReportRepository, ReportRepository>();
builder.Services.AddScoped<AccountService>();
builder.Services.AddScoped<ExchangeService>();
builder.Services.AddScoped<TeachingService>();
builder.Services.AddScoped<ReportService>();
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton(new TokenService(jwtKey));
builder.Services.AddExceptionHandler<AppExceptionHandler>();
builder.Services.AddProblemDetails();

builder.Services.AddControllers().AddJsonOptions(o =>
{
    o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    o.JsonSerializerOptions.Converters.Add(new UtcDateTimeConverter());
    o.JsonSerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.Never;
});
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true, ValidIssuer = TokenService.Issuer, ValidateAudience = true, ValidAudience = TokenService.Issuer,
        ValidateIssuerSigningKey = true, IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)), ClockSkew = TimeSpan.FromMinutes(1),
        NameClaimType = "sub", RoleClaimType = "role",
    };
});
builder.Services.AddAuthorization();
var origins = cfg.GetSection("Cors:Origins").Get<string[]>() ?? ["http://localhost:5173"];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();
app.UseExceptionHandler();
if (app.Environment.IsDevelopment()) { app.UseSwagger(); app.UseSwaggerUI(); }
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();

public partial class Program;
