using System.ComponentModel.DataAnnotations;

namespace CollegePortal.Models;

public class Course
{
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Title { get; set; } = string.Empty;

    [StringLength(500)]
    public string? Description { get; set; }

    [Range(1, 10)]
    public int Credits { get; set; }
}