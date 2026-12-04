using System.Reflection;
using System.Runtime.CompilerServices;
using CollegePortal.Controllers;
using CollegePortal.Data;
using CollegePortal.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Moq;
using Xunit;

namespace CollegePortal.Tests;

public class CoursesControllerTests
{
    private readonly Mock<ICourseRepository> _repo = new();
    private readonly CoursesController _controller;

    public CoursesControllerTests()
    {
        _controller = new CoursesController(_repo.Object);
    }

    // SqlException has no public constructor, so create one with reflection
    private static SqlException MakeSqlException() =>
        (SqlException)RuntimeHelpers.GetUninitializedObject(typeof(SqlException));

    // 1. Valid input -> expected output
    [Fact]
    public async Task GetAll_ReturnsOk_WithCourses()
    {
        // Arrange
        _repo.Setup(r => r.GetAllAsync()).ReturnsAsync(new List<Course>
        {
            new() { Id = 1, Title = "Math", Credits = 4 },
            new() { Id = 2, Title = "Physics", Credits = 3 }
        });
        // Act
        var result = await _controller.GetAll();
        // Assert
        var ok = Assert.IsType<OkObjectResult>(result);
        Assert.Equal(2, ((IEnumerable<Course>)ok.Value!).Count());
    }

    // 2. Edge case: id that does not exist
    [Fact]
    public async Task GetById_ReturnsNotFound_WhenMissing()
    {
        _repo.Setup(r => r.GetByIdAsync(99)).ReturnsAsync((Course?)null);
        var result = await _controller.GetById(99);
        Assert.IsType<NotFoundResult>(result);
    }

    // 3. Edge case: null body
    [Fact]
    public async Task Create_ReturnsBadRequest_WhenNull()
    {
        var result = await _controller.Create(null);
        Assert.IsType<BadRequestObjectResult>(result);
        _repo.Verify(r => r.AddAsync(It.IsAny<Course>()), Times.Never);
    }

    // 4. Valid create
    [Fact]
    public async Task Create_ReturnsCreated_WhenValid()
    {
        _repo.Setup(r => r.AddAsync(It.IsAny<Course>())).ReturnsAsync(10);
        var result = await _controller.Create(new Course { Title = "Chem", Credits = 3 });
        var created = Assert.IsType<CreatedAtActionResult>(result);
        Assert.Equal(10, ((Course)created.Value!).Id);
    }

    // 5. Edge case: invalid credits
    [Fact]
    public async Task Create_ReturnsBadRequest_WhenCreditsInvalid()
    {
        var result = await _controller.Create(new Course { Title = "Bad", Credits = 0 });
        Assert.IsType<BadRequestObjectResult>(result);
    }

    // 6. Update of a non-existing record
    [Fact]
    public async Task Update_ReturnsNotFound_WhenNoRowUpdated()
    {
        _repo.Setup(r => r.UpdateAsync(It.IsAny<Course>())).ReturnsAsync(false);
        var result = await _controller.Update(5, new Course { Title = "X", Credits = 2 });
        Assert.IsType<NotFoundResult>(result);
    }

    // 7. Valid delete
    [Fact]
    public async Task Delete_ReturnsNoContent_WhenDeleted()
    {
        _repo.Setup(r => r.DeleteAsync(1)).ReturnsAsync(true);
        var result = await _controller.Delete(1);
        Assert.IsType<NoContentResult>(result);
    }

    // 8. Exception handling: SqlException on read
    [Fact]
    public async Task GetAll_Returns500_OnSqlException()
    {
        _repo.Setup(r => r.GetAllAsync()).ThrowsAsync(MakeSqlException());
        var result = await _controller.GetAll();
        Assert.Equal(500, Assert.IsType<ObjectResult>(result).StatusCode);
    }

    // 9. Exception handling: SqlException on delete
    [Fact]
    public async Task Delete_Returns500_OnSqlException()
    {
        _repo.Setup(r => r.DeleteAsync(It.IsAny<int>())).ThrowsAsync(MakeSqlException());
        var result = await _controller.Delete(1);
        Assert.Equal(500, Assert.IsType<ObjectResult>(result).StatusCode);
    }

    // 10. Role-based access: write endpoints are Teacher-only
    [Theory]
    [InlineData(nameof(CoursesController.Create))]
    [InlineData(nameof(CoursesController.Update))]
    [InlineData(nameof(CoursesController.Delete))]
    public void WriteActions_RequireTeacherRole(string methodName)
    {
        var method = typeof(CoursesController).GetMethod(methodName)!;
        var attr = method.GetCustomAttribute<AuthorizeAttribute>();
        Assert.NotNull(attr);
        Assert.Equal("Teacher", attr!.Roles);
    }

    // 11. Role-based access: read endpoints have no Teacher restriction
    [Theory]
    [InlineData(nameof(CoursesController.GetAll))]
    [InlineData(nameof(CoursesController.GetById))]
    public void ReadActions_AreNotTeacherOnly(string methodName)
    {
        var method = typeof(CoursesController).GetMethod(methodName)!;
        Assert.Null(method.GetCustomAttribute<AuthorizeAttribute>());
    }
}