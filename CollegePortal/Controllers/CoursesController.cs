using CollegePortal.Data;
using CollegePortal.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;

namespace CollegePortal.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // any logged-in user (Student or Teacher) can read
public class CoursesController : ControllerBase
{
    private readonly ICourseRepository _repo;

    public CoursesController(ICourseRepository repo)
    {
        _repo = repo;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try { return Ok(await _repo.GetAllAsync()); }
        catch (SqlException) { return StatusCode(500, new { message = "Database error" }); }
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        try
        {
            var course = await _repo.GetByIdAsync(id);
            return course == null ? NotFound() : Ok(course);
        }
        catch (SqlException) { return StatusCode(500, new { message = "Database error" }); }
    }

    [HttpPost]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Create([FromBody] Course? course)
    {
        if (course == null || string.IsNullOrWhiteSpace(course.Title) || course.Credits <= 0)
            return BadRequest(new { message = "Invalid course data" });
        try
        {
            course.Id = await _repo.AddAsync(course);
            return CreatedAtAction(nameof(GetById), new { id = course.Id }, course);
        }
        catch (SqlException) { return StatusCode(500, new { message = "Database error" }); }
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Update(int id, [FromBody] Course? course)
    {
        if (course == null || string.IsNullOrWhiteSpace(course.Title) || course.Credits <= 0)
            return BadRequest(new { message = "Invalid course data" });
        try
        {
            course.Id = id;
            return await _repo.UpdateAsync(course) ? NoContent() : NotFound();
        }
        catch (SqlException) { return StatusCode(500, new { message = "Database error" }); }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Teacher")]
    public async Task<IActionResult> Delete(int id)
    {
        try { return await _repo.DeleteAsync(id) ? NoContent() : NotFound(); }
        catch (SqlException) { return StatusCode(500, new { message = "Database error" }); }
    }
}