using CollegePortal.Models;
using Microsoft.Data.SqlClient;

namespace CollegePortal.Data;

public class CourseRepository : ICourseRepository
{
    private readonly string _connStr;

    public CourseRepository(IConfiguration config)
    {
        _connStr = config.GetConnectionString("DefaultConnection")!;
    }

    public async Task<IEnumerable<Course>> GetAllAsync()
    {
        var list = new List<Course>();
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand("SELECT Id, Title, Description, Credits FROM Courses", conn);
        await conn.OpenAsync();
        using var reader = await cmd.ExecuteReaderAsync();
        while (await reader.ReadAsync())
            list.Add(Map(reader));
        return list;
    }

    public async Task<Course?> GetByIdAsync(int id)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand("SELECT Id, Title, Description, Credits FROM Courses WHERE Id = @Id", conn);
        cmd.Parameters.AddWithValue("@Id", id);
        await conn.OpenAsync();
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? Map(reader) : null;
    }

    public async Task<int> AddAsync(Course c)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand(
            "INSERT INTO Courses (Title, Description, Credits) OUTPUT INSERTED.Id VALUES (@Title, @Desc, @Credits)", conn);
        cmd.Parameters.AddWithValue("@Title", c.Title);
        cmd.Parameters.AddWithValue("@Desc", (object?)c.Description ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@Credits", c.Credits);
        await conn.OpenAsync();
        return (int)(await cmd.ExecuteScalarAsync())!;
    }

    public async Task<bool> UpdateAsync(Course c)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand(
            "UPDATE Courses SET Title=@Title, Description=@Desc, Credits=@Credits WHERE Id=@Id", conn);
        cmd.Parameters.AddWithValue("@Id", c.Id);
        cmd.Parameters.AddWithValue("@Title", c.Title);
        cmd.Parameters.AddWithValue("@Desc", (object?)c.Description ?? DBNull.Value);
        cmd.Parameters.AddWithValue("@Credits", c.Credits);
        await conn.OpenAsync();
        return await cmd.ExecuteNonQueryAsync() > 0;
    }

    public async Task<bool> DeleteAsync(int id)
    {
        using var conn = new SqlConnection(_connStr);
        using var cmd = new SqlCommand("DELETE FROM Courses WHERE Id=@Id", conn);
        cmd.Parameters.AddWithValue("@Id", id);
        await conn.OpenAsync();
        return await cmd.ExecuteNonQueryAsync() > 0;
    }

    private static Course Map(SqlDataReader r) => new()
    {
        Id = r.GetInt32(0),
        Title = r.GetString(1),
        Description = r.IsDBNull(2) ? null : r.GetString(2),
        Credits = r.GetInt32(3)
    };
}