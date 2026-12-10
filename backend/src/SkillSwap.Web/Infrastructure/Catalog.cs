using System.Text.Json;

namespace SkillSwap.Web.Infrastructure;

public sealed record Cat(int Id, string En, string Ar, string Icon, int H, string Slug);
public sealed record SkillInfo(int Id, string En, string Ar, int Cat, string DescEn, string DescAr, string Slug);
public sealed record Pair(string En, string Ar);
public sealed record SeedUser(string Email, string En, string Ar, int[] Langs, int Since, int C, string Role);

/// <summary>
/// Read-only bilingual data loaded once at start-up: skill and category names in English and Arabic, UI strings,
/// icons, and the list of artwork files in wwwroot/assets. Database ids are 1-based and match the catalogue order.
/// </summary>
public sealed class Catalog
{
    sealed record CatalogFile(List<Cat> Cats, List<SkillInfo> Skills, List<Pair> Countries, List<string> Tz, List<Pair> Langs, List<SeedUser> Users,
        Dictionary<string, string> Heads, Dictionary<string, string> Reviews);
    sealed record I18nFile(Dictionary<string, string[]> Tr, Dictionary<string, string[][]> Pl);

    public IReadOnlyList<Cat> Cats { get; }
    public IReadOnlyList<SkillInfo> Skills { get; }
    public IReadOnlyList<Pair> Countries { get; }
    public IReadOnlyList<string> TimeZones { get; }
    public IReadOnlyList<Pair> Languages { get; }
    public IReadOnlyDictionary<string, string[]> Strings { get; }
    public IReadOnlyDictionary<string, string[][]> Plurals { get; }
    public IReadOnlyDictionary<string, string> Icons { get; }
    public IReadOnlySet<string> Assets { get; }
    readonly Dictionary<string, SeedUser> byEmail, byName;
    readonly Dictionary<string, string> heads, reviews;

    public Catalog(IWebHostEnvironment env)
    {
        var o = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
        string Read(string f) => File.ReadAllText(Path.Combine(env.ContentRootPath, "Resources", f));
        var c = JsonSerializer.Deserialize<CatalogFile>(Read("catalog.json"), o)!;
        var i = JsonSerializer.Deserialize<I18nFile>(Read("i18n.json"), o)!;
        foreach (var (k, v) in JsonSerializer.Deserialize<Dictionary<string, string[]>>(Read("i18n.web.json"))!) i.Tr[k] = v;
        (Cats, Skills, Countries, TimeZones, Languages) = (c.Cats, c.Skills, c.Countries, c.Tz, c.Langs);
        (Strings, Plurals) = (i.Tr, i.Pl);
        Icons = JsonSerializer.Deserialize<Dictionary<string, string>>(Read("icons.json"))!;
        byEmail = c.Users.ToDictionary(u => u.Email); byName = c.Users.GroupBy(u => u.En).ToDictionary(g => g.Key, g => g.First());
        (heads, reviews) = (c.Heads, c.Reviews);
        var root = Path.Combine(env.WebRootPath, "assets");
        Assets = Directory.Exists(root)
            ? Directory.EnumerateFiles(root, "*.png", SearchOption.AllDirectories).Select(f => Path.GetRelativePath(root, f).Replace('\\', '/')).ToHashSet()
            : new HashSet<string>();
    }

    public Cat Cat(int id) => Cats[id - 1];
    public SkillInfo Skill(int id) => Skills[id - 1];
    public IReadOnlyList<SeedUser> SeedUsers => byEmail.Values.ToList();
    public SeedUser? SeedFor(string? email, string fullName) => email is not null && byEmail.TryGetValue(email, out var s) ? s : byName.GetValueOrDefault(fullName);
    public string HeadAr(string? en) => en is null ? "" : heads.GetValueOrDefault(en, en);
    public string ReviewAr(string? en) => en is null ? "" : reviews.GetValueOrDefault(en, en);
    public int CountryIndex(string? en) => Math.Max(0, Countries.ToList().FindIndex(x => x.En == en));
}
