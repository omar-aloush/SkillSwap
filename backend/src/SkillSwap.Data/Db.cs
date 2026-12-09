using System.Data;
using Dapper;
using Microsoft.Data.SqlClient;
using SkillSwap.Domain;

namespace SkillSwap.Data;

/// <summary>Opens SQL Server connections and turns THROW 500xx errors from stored procedures into <see cref="AppException"/>.</summary>
public sealed class Db(string connectionString)
{
    public async Task<T> Run<T>(Func<SqlConnection, Task<T>> work)
    {
        await using var cn = new SqlConnection(connectionString);
        try { await cn.OpenAsync(); return await work(cn); }
        catch (SqlException ex) when (ex.Number is >= 50000 and < 51000) { throw new AppException(ex.Message, ex.Message == "admins_only" ? 403 : 400); }
        catch (SqlException ex) when (ex.Number is 2627 or 2601) { throw new AppException("err_duplicate"); }   // unique key violations
    }
    public Task Exec(string proc, object args) => Run(cn => cn.ExecuteAsync(proc, args, commandType: CommandType.StoredProcedure));
    public Task<T> Scalar<T>(string proc, object args) => Run(cn => cn.ExecuteScalarAsync<T>(proc, args, commandType: CommandType.StoredProcedure))!;
}
