using CollegePortal.Models;
using Microsoft.Data.SqlClient;

namespace CollegePortal.Data;

public class UserRepository : IUserRepository
{
    private readonly string _connStr;

    public UserRepository(IConfiguration config)
    {
        _connStr = config.GetConnectionString("DefaultConnection")!;
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand(
            "SELECT Id, Name, DOB, Designation, Email, PasswordHash FROM Users WHERE Email=@Email", conn);
        cmd.Parameters.AddWithValue("@Email", email);
        await conn.OpenAsync();
        using var r = await cmd.ExecuteReaderAsync();
        if (!await r.ReadAsync()) return null;
        return new User
        {
            Id = r.GetInt32(0),
            Name = r.GetString(1),
            DOB = r.GetDateTime(2),
            Designation = r.GetString(3),
            Email = r.GetString(4),
            PasswordHash = r.GetString(5)
        };
    }

    public async Task<int> AddAsync(User u)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand(
            @"INSERT INTO Users (Name, DOB, Designation, Email, PasswordHash)
              OUTPUT INSERTED.Id VALUES (@Name, @DOB, @Des, @Email, @Hash)", conn);
        cmd.Parameters.AddWithValue("@Name", u.Name);
        cmd.Parameters.AddWithValue("@DOB", u.DOB);
        cmd.Parameters.AddWithValue("@Des", u.Designation);
        cmd.Parameters.AddWithValue("@Email", u.Email);
        cmd.Parameters.AddWithValue("@Hash", u.PasswordHash);
        await conn.OpenAsync();
        return (int)(await cmd.ExecuteScalarAsync())!;
    }
}