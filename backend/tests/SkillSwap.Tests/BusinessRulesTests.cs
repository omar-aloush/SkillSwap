using SkillSwap.Domain;
using SkillSwap.Services;

namespace SkillSwap.Tests;

public class RulesTests
{
    [Theory, InlineData("Omar"), InlineData("عمر"), InlineData("Mary-Jane"), InlineData("O'Neil")]
    public void Accepts_valid_names(string n) => Assert.Equal(n, Rules.Name(n, "first"));

    [Theory, InlineData(""), InlineData("A"), InlineData("R2D2"), InlineData("<script>")]
    public void Rejects_bad_names(string n) => Assert.Equal("err_name", Assert.Throws<AppException>(() => Rules.Name(n, "first")).Code);

    [Fact] public void Normalises_email() => Assert.Equal("omar@x.com", Rules.Email("  Omar@X.com "));
    [Theory, InlineData("short1"), InlineData("allletters"), InlineData("12345678")]
    public void Rejects_weak_passwords(string p) => Assert.Equal("err_pw", Assert.Throws<AppException>(() => Rules.Password(p)).Code);

    [Theory, InlineData(0), InlineData(21), InlineData(-3)]
    public void Price_must_be_1_to_20(int p) => Assert.Equal("err_price", Assert.Throws<AppException>(() => Rules.Price(p)).Code);
    [Theory, InlineData(0), InlineData(6)]
    public void Rating_must_be_1_to_5(int r) => Assert.Throws<AppException>(() => Rules.Rating(r));
    [Fact] public void Slot_end_must_be_after_start() => Assert.Equal("err_slot_order", Assert.Throws<AppException>(() => Rules.Hours(18, 17)).Code);
    [Fact] public void Admin_amount_cannot_be_zero() => Assert.Equal("err_amount", Assert.Throws<AppException>(() => Rules.Amount(0)).Code);
}

public class PasswordTests
{
    [Fact] public void Pbkdf2_roundtrip()
    {
        var h = PasswordHasher.Hash("demo1234x");
        Assert.StartsWith("pbkdf2$", h);
        Assert.True(PasswordHasher.Verify("demo1234x", h));
        Assert.False(PasswordHasher.Verify("wrong", h));
        Assert.NotEqual(h, PasswordHasher.Hash("demo1234x"));   // random salt
    }
    [Fact] public void Verifies_seed_sha256_hash() =>
        Assert.True(PasswordHasher.Verify("demo1234", "0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d"));
}

public class ServiceTests
{
    sealed class FakeAccounts : IAccountRepository
    {
        public UserAccount? User;
        public Task<UserAccount?> GetByEmailAsync(string email) => Task.FromResult(User?.Email == email ? User : null);
        public Task<UserAccount?> GetByIdAsync(int userId) => Task.FromResult(User?.UserID == userId ? User : null);
        public Task<int> RegisterAsync(NewUser user) => Task.FromResult(99);
        public NewUser? CreatedAdmin; public string? NewHash;
        public Task<int> CreateAdminAsync(int adminId, NewUser user) { CreatedAdmin = user; return Task.FromResult(100); }
        public Task ChangePasswordAsync(int userId, string hash) { NewHash = hash; return Task.CompletedTask; }
        public Task<Bootstrap> BootstrapAsync(int userId) => throw new NotImplementedException();
        public Task UpdateProfileAsync(ProfileUpdate profile) => Task.CompletedTask;
        public Task MarkReadAsync(int userId, int? id) => Task.CompletedTask;
        public Task AdjustCreditsAsync(int adminId, int userId, int amount, string reason) => Task.CompletedTask;
    }
    sealed class FakeExchange : IExchangeRepository
    {
        public int Calls;
        public Task<int> CreateRequestAsync(int r, int o, int a, DateTime s) { Calls++; return Task.FromResult(1); }
        public Task RespondAsync(int a, int b, bool c) => Task.CompletedTask;
        public Task CancelAsync(int a, int b) => Task.CompletedTask;
        public Task CompleteAsync(int a, int b) => Task.CompletedTask;
        public Task AddReviewAsync(int a, int b, byte c, string? d) { Calls++; return Task.CompletedTask; }
    }

    [Fact] public async Task Login_rejects_wrong_password()
    {
        var repo = new FakeAccounts { User = new(1, "Omar", "Aloush", "omar@x.com", PasswordHasher.Hash("demo1234"), "Member") };
        var svc = new AccountService(repo);
        Assert.Equal(1, (await svc.LoginAsync("OMAR@x.com", "demo1234")).UserId);
        var ex = await Assert.ThrowsAsync<AppException>(() => svc.LoginAsync("omar@x.com", "nope"));
        Assert.Equal(401, ex.Status);
    }
    [Fact] public async Task Register_validates_before_touching_the_database() =>
        Assert.Equal("err_email", (await Assert.ThrowsAsync<AppException>(() => new AccountService(new FakeAccounts()).RegisterAsync(new("Omar", "Aloush", "not-an-email", "demo1234", "Jordan", "Asia/Amman", null)))).Code);
    [Fact] public async Task Only_admins_adjust_credits() =>
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => new AccountService(new FakeAccounts()).AdjustAsync(1, "Member", 2, 5, "bonus"))).Status);
    [Fact] public async Task Cannot_book_in_the_past()
    {
        var repo = new FakeExchange();
        await Assert.ThrowsAsync<AppException>(() => new ExchangeService(repo, TimeProvider.System).RequestAsync(1, 1, 1, DateTime.UtcNow.AddHours(-1)));
        Assert.Equal(0, repo.Calls);
    }
    [Fact] public async Task Review_text_limited_to_1000_characters() =>
        await Assert.ThrowsAsync<AppException>(() => new ExchangeService(new FakeExchange(), TimeProvider.System).ReviewAsync(1, 1, 5, new string('x', 1001)));

    static FakeAccounts WithOmar() => new() { User = new(1, "Omar", "Aloush", "omar@x.com", PasswordHasher.Hash("demo1234"), "Member") };

    [Fact] public async Task Change_password_requires_the_current_password()
    {
        var repo = WithOmar();
        var ex = await Assert.ThrowsAsync<AppException>(() => new AccountService(repo).ChangePasswordAsync(1, "wrong123", "newpass99"));
        Assert.Equal(("err_pw_current", "current"), (ex.Code, ex.Field));
        Assert.Null(repo.NewHash);
    }
    [Fact] public async Task Change_password_rejects_weak_or_unchanged_passwords()
    {
        var svc = new AccountService(WithOmar());
        Assert.Equal("err_pw", (await Assert.ThrowsAsync<AppException>(() => svc.ChangePasswordAsync(1, "demo1234", "short"))).Code);
        Assert.Equal("err_pw_same", (await Assert.ThrowsAsync<AppException>(() => svc.ChangePasswordAsync(1, "demo1234", "demo1234"))).Code);
    }
    [Fact] public async Task Change_password_stores_a_new_pbkdf2_hash()
    {
        var repo = WithOmar();
        await new AccountService(repo).ChangePasswordAsync(1, "demo1234", "newpass99");
        Assert.True(PasswordHasher.Verify("newpass99", repo.NewHash!));
        Assert.False(PasswordHasher.Verify("demo1234", repo.NewHash!));
    }
    [Fact] public async Task Only_admins_create_admins()
    {
        var repo = new FakeAccounts();
        var input = new RegisterInput("Sara", "Admin", "sara@x.com", "secret123", "Jordan", "Asia/Amman", null);
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => new AccountService(repo).CreateAdminAsync(1, "Member", input))).Status);
        Assert.Null(repo.CreatedAdmin);
        Assert.Equal(100, await new AccountService(repo).CreateAdminAsync(2, "Admin", input));
        Assert.True(PasswordHasher.Verify("secret123", repo.CreatedAdmin!.PasswordHash));
    }
    [Fact] public async Task New_admin_is_validated_like_a_registration() =>
        Assert.Equal("err_pw", (await Assert.ThrowsAsync<AppException>(() => new AccountService(new FakeAccounts()).CreateAdminAsync(2, "Admin", new("Sara", "Admin", "sara@x.com", "weak", "Jordan", "Asia/Amman", null)))).Code);
    [Fact] public async Task Platform_reports_are_for_admins_only() =>
        Assert.Equal(403, (await Assert.ThrowsAsync<AppException>(() => new ReportService(null!).AdminAsync(1, "Member"))).Status);
}
