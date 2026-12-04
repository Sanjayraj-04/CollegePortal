using CollegePortal.Models;

namespace CollegePortal.Data;

public interface IUserRepository
{
    Task<User?> GetByEmailAsync(string email);
    Task<int> AddAsync(User user);
}