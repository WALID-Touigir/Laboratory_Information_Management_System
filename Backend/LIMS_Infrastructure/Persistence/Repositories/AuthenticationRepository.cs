using LIMS_Application.Authentication.Interfaces;
using LIMS_Domain.Entities.Security;
using Microsoft.EntityFrameworkCore;
using LIMS_Application.Authentication.DTOs;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class AuthenticationRepository : IAuthenticationRepository
    {


        private readonly ApplicationDbContext _context;

        public AuthenticationRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        // -----------------------------
        // Users
        // -----------------------------

        public async Task<User?> GetByEmailAsync(string email)
        {
            return await _context.Users
                .FirstOrDefaultAsync(x => x.Email == email);
        }

        public async Task<User?> GetCurrentUserAsync(string publicId)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.PublicId == publicId);
        }
        public async Task<User?> GetUserByIdAsync(int Id)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.Id == Id);
        }
        public async Task<User?> GetByPublicIdAsync(string publicID)
        {
            return await _context.Users.FirstOrDefaultAsync(x => x.PublicId == publicID);
        }

        // -----------------------------
        // Refresh Tokens
        // -----------------------------

        public async Task<RefreshToken?> GetRefreshTokenAsync(string token)
        {
            return await _context.RefreshTokens.FirstOrDefaultAsync(x => x.Token == token);
        }

        public async Task<RefreshToken?> GetActiveRefreshTokenAsync(int UserId)
        {
            return await _context.RefreshTokens
                .FirstOrDefaultAsync(x =>
                    x.UserId == UserId &&
                    x.IsValid);
        }

        public async Task<List<RefreshToken>> GetActiveRefreshTokensAsync(int Id)
        {
            return await _context.RefreshTokens
                .Where(x =>
                    x.Id == Id &&
                    x.IsValid)
                .ToListAsync();
        }

        public async Task AddRefreshTokenAsync(RefreshToken refreshToken)
        {
            await _context.RefreshTokens.AddAsync(refreshToken);
        }

        public void UpdateRefreshToken(RefreshToken refreshToken)
        {
            _context.RefreshTokens.Update(refreshToken);
        }

        public void DeleteRefreshToken(RefreshToken refreshToken)
        {
            _context.RefreshTokens.Remove(refreshToken);
        }
    }

}
