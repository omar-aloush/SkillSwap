using System.Security.Cryptography;
using System.Text;

namespace SkillSwap.Services;

/// <summary>PBKDF2-SHA256 (100,000 iterations, random salt). Also verifies the plain SHA-256 hashes used by the demo seed data.</summary>
public static class PasswordHasher
{
    const int Iterations = 100_000;
    public static string Hash(string password)
    {
        var salt = RandomNumberGenerator.GetBytes(16);
        var key = Rfc2898DeriveBytes.Pbkdf2(password, salt, Iterations, HashAlgorithmName.SHA256, 32);
        return $"pbkdf2${Iterations}${Convert.ToBase64String(salt)}${Convert.ToBase64String(key)}";
    }
    public static bool Verify(string password, string stored)
    {
        var p = stored.Split('$');
        if (p is ["pbkdf2", var it, var salt, var key])
        {
            var actual = Rfc2898DeriveBytes.Pbkdf2(password, Convert.FromBase64String(salt), int.Parse(it), HashAlgorithmName.SHA256, 32);
            return CryptographicOperations.FixedTimeEquals(actual, Convert.FromBase64String(key));
        }
        if (stored.Length == 64)   // legacy seed format: hex SHA-256
            return CryptographicOperations.FixedTimeEquals(SHA256.HashData(Encoding.UTF8.GetBytes(password)), Convert.FromHexString(stored));
        return false;
    }
}
