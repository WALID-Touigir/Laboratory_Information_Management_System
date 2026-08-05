using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Authentication.DTOs;
using LIMS_Application.Users.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Authentication.Interfaces
{
    public interface IAuthenticationRepository
    {
        // ---------- Users ----------

        Task<User?> GetByEmailAsync(string email);
        
        Task<User> GetUserByIdAsync(int UserId);

        Task<User?> GetByPublicIdAsync(string publicId);

        // ---------- Refresh Tokens ----------

        Task<RefreshToken?> GetRefreshTokenAsync(string token);

        Task<RefreshToken?> GetActiveRefreshTokenAsync(int Id);

        Task<List<RefreshToken>> GetActiveRefreshTokensAsync(int UserId);

        Task AddRefreshTokenAsync(RefreshToken refreshToken);

        void UpdateRefreshToken(RefreshToken refreshToken);

        void DeleteRefreshToken(RefreshToken refreshToken);
    }
}
