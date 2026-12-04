using CollegePortal.Data;
using CollegePortal.Models;
using CollegePortal.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace CollegePortal.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IUserRepository _users;
    private readonly TokenService _tokens;

    public AuthController(IUserRepository users, TokenService tokens)
    {
        _users = users;
        _tokens = tokens;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterDto dto)
    {
        try
        {
            if (await _users.GetByEmailAsync(dto.Email) != null)
                return Conflict(new { message = "Email already registered" });

            var user = new User
            {
                Name = dto.Name,
                DOB = dto.DOB,
                Designation = dto.Designation,
                Email = dto.Email,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password)
            };
            user.Id = await _users.AddAsync(user);
            return Ok(new { message = "Registered successfully" });
        }
        catch (SqlException)
        {
            return StatusCode(500, new { message = "Database error" });
        }
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        try
        {
            var user = await _users.GetByEmailAsync(dto.Email);
            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
                return Unauthorized(new { message = "Invalid email or password" });

            return Ok(new { token = _tokens.CreateToken(user), name = user.Name, role = user.Designation });
        }
        catch (SqlException)
        {
            return StatusCode(500, new { message = "Database error" });
        }
    }
}