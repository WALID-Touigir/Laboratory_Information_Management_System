using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Entities.Security;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class UserRepository : IUserRepository
    {
        private readonly ApplicationDbContext _context;

        public UserRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> ExistsByPublicIdAsync(string publicId)
        {
            return await _context.Users
                .AnyAsync(x => x.PublicId == publicId);
        }

        public async Task<bool> ExistsByIdAsync(int id)
        {
            return await _context.Users
                .AnyAsync(x => x.Id == id);
        }

        public async Task<bool> ExistsByEmailAsync(string email)
        {
            return await _context.Users
                .AnyAsync(x => x.Email == email);
        }

        public async Task<List<UserDto>> GetAll()
        {
            return await _context.Users
                .AsNoTracking()
                .Select(u => new UserDto
                {
                    PublicId = u.PublicId,
                    FullName = u.FullName,
                    Email = u.Email,
                    Role = u.Role,
                    Title = u.Title,
                    Department = u.Department,
                    IsActive = u.IsActive
                })
                .ToListAsync();
        }

        public async Task<User?> GetByIdAsync(int id)
        {
            return await _context.Users
                .FirstOrDefaultAsync(x => x.Id == id);
        }
        public async Task<User?> GetUserByPublicID(string publicID)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.PublicId == publicID);
        }

        public async Task<User?> GetByPublicIdAsync(string publicId)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.PublicId == publicId);
        }

        public async Task<List<User>> GetUsersAsync()
        {
            return await _context.Users
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task AddAsync(User user)
        {
            await _context.Users.AddAsync(user);
        }

        public void Update(User user)
        {
            _context.Users.Update(user);
        }

        public void Delete(User user)
        {
            _context.Users.Remove(user);
        }
    }
}