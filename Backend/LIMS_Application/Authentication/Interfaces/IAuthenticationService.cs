using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Authentication.DTOs;
using LIMS_Application.Users.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Authentication.Interfaces
{
    public interface IAuthenticationService
    {
        Task<Result<LoginResponse>> LoginAsync(LoginRequest request);

        Task<Result<LogoutResponse>> LogoutAsync(string publicId);

        Task<Result<RefreshTokenResponse>> RefreshTokenAsync(RefreshTokenRequest request);

        Task<Result<UserDto>> GetCurrentUserAsync(string publicId);

    }
}

