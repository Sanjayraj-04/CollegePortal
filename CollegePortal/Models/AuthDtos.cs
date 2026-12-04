using System.ComponentModel.DataAnnotations;

namespace CollegePortal.Models;

public class RegisterDto
{
    [Required] public string Name { get; set; } = string.Empty;
    [Required] public DateTime DOB { get; set; }
    [Required, RegularExpression("^(Teacher|Student)$")] public string Designation { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required, MinLength(6)] public string Password { get; set; } = string.Empty;
}

public class LoginDto
{
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Password { get; set; } = string.Empty;
}