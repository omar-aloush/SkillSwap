using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SkillSwap.Data;
using SkillSwap.Services;

namespace SkillSwap.Api.Controllers;

public sealed record LoginBody(string? Email, string? Password);
public sealed record RequestBody(int OfferId, int SlotId, DateTime Start);
public sealed record RespondBody(bool Accept);
public sealed record ReviewBody(int Stars, string? Text);
public sealed record SlotBody(int Day, int Start, int End);
public sealed record MoveBody(int Direction);
public sealed record ReadBody(int? Id);
public sealed record AdjustBody(int Amount, string? Reason);
public sealed record PasswordBody(string? Current, string? Next);

[ApiController, Route("api/auth")]
public sealed class AuthController(AccountService accounts, TokenService tokens) : ControllerBase
{
    [HttpPost("login")] public async Task<IActionResult> Login(LoginBody b) { var r = await accounts.LoginAsync(b.Email, b.Password); return Ok(new { token = tokens.Create(r.UserId, r.Role), userId = r.UserId }); }
    [HttpPost("register")] public async Task<IActionResult> Register(RegisterInput b) { var r = await accounts.RegisterAsync(b); return Ok(new { token = tokens.Create(r.UserId, r.Role), userId = r.UserId }); }
}

[ApiController, Route("api/health")]
public sealed class HealthController(Db db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Get() => Ok(new { status = "ok", database = await db.Run(cn => Task.FromResult(cn.Database)) });
}

[ApiController, Authorize, Route("api")]
public sealed class MeController(AccountService accounts) : ControllerBase
{
    [HttpGet("bootstrap")] public async Task<IActionResult> Bootstrap() => Ok(await accounts.BootstrapAsync(User.Id()));
    [HttpPut("profile")] public async Task<IActionResult> Profile(ProfileInput b) { await accounts.UpdateProfileAsync(User.Id(), b); return NoContent(); }
    [HttpPost("notifications/read")] public async Task<IActionResult> Read(ReadBody b) { await accounts.MarkReadAsync(User.Id(), b.Id); return NoContent(); }
    [HttpPut("account/password")] public async Task<IActionResult> Password(PasswordBody b) { await accounts.ChangePasswordAsync(User.Id(), b.Current, b.Next); return NoContent(); }
    [HttpPost("admin/users")] public async Task<IActionResult> CreateAdmin(RegisterInput b) => Ok(new { id = await accounts.CreateAdminAsync(User.Id(), User.Role(), b) });
    [HttpPost("admin/users/{id:int}/adjust")] public async Task<IActionResult> Adjust(int id, AdjustBody b) { await accounts.AdjustAsync(User.Id(), User.Role(), id, b.Amount, b.Reason); return NoContent(); }
}

[ApiController, Authorize, Route("api/requests")]
public sealed class RequestsController(ExchangeService exchange) : ControllerBase
{
    [HttpPost] public async Task<IActionResult> Create(RequestBody b) => Ok(new { id = await exchange.RequestAsync(User.Id(), b.OfferId, b.SlotId, b.Start) });
    [HttpPost("{id:int}/respond")] public async Task<IActionResult> Respond(int id, RespondBody b) { await exchange.RespondAsync(User.Id(), id, b.Accept); return NoContent(); }
    [HttpPost("{id:int}/cancel")] public async Task<IActionResult> Cancel(int id) { await exchange.CancelAsync(User.Id(), id); return NoContent(); }
    [HttpPost("{id:int}/complete")] public async Task<IActionResult> Complete(int id) { await exchange.CompleteAsync(User.Id(), id); return NoContent(); }
    [HttpPost("{id:int}/review")] public async Task<IActionResult> Review(int id, ReviewBody b) { await exchange.ReviewAsync(User.Id(), id, b.Stars, b.Text); return NoContent(); }
}

[ApiController, Authorize, Route("api")]
public sealed class TeachingController(TeachingService teaching) : ControllerBase
{
    [HttpPost("offers")] public async Task<IActionResult> Add(OfferInput b) => Ok(new { id = await teaching.SaveOfferAsync(User.Id(), null, b) });
    [HttpPut("offers/{id:int}")] public async Task<IActionResult> Edit(int id, OfferInput b) => Ok(new { id = await teaching.SaveOfferAsync(User.Id(), id, b) });
    [HttpDelete("offers/{id:int}")] public async Task<IActionResult> Delete(int id) { await teaching.DeleteOfferAsync(User.Id(), id); return NoContent(); }
    [HttpPost("availability")] public async Task<IActionResult> AddSlot(SlotBody b) => Ok(new { id = await teaching.AddSlotAsync(User.Id(), b.Day, b.Start, b.End) });
    [HttpDelete("availability/{id:int}")] public async Task<IActionResult> DeleteSlot(int id) { await teaching.DeleteSlotAsync(User.Id(), id); return NoContent(); }
    [HttpPost("wishlist/{skillId:int}")] public async Task<IActionResult> AddWanted(int skillId) { await teaching.AddWantedAsync(User.Id(), skillId); return NoContent(); }
    [HttpDelete("wishlist/{skillId:int}")] public async Task<IActionResult> RemoveWanted(int skillId) { await teaching.RemoveWantedAsync(User.Id(), skillId); return NoContent(); }
    [HttpPost("wishlist/{skillId:int}/move")] public async Task<IActionResult> Move(int skillId, MoveBody b) { await teaching.MoveWantedAsync(User.Id(), skillId, b.Direction); return NoContent(); }
}

[ApiController, Authorize, Route("api/reports")]
public sealed class ReportsController(ReportService reports) : ControllerBase
{
    [HttpGet("me")] public async Task<IActionResult> Mine() => Ok(await reports.MemberAsync(User.Id()));
    [HttpGet("admin")] public async Task<IActionResult> Platform() => Ok(await reports.AdminAsync(User.Id(), User.Role()));
}
