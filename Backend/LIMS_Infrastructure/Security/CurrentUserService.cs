using System.Security.Claims;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;
using LIMS_Infrastructure.Persistence.Repositories;
using Microsoft.AspNetCore.Http;

namespace LIMS_Infrastructure.Security;
public class CurrentUserService : ICurrentUserService
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly IAuthenticationRepository _authenticationRepository;

    public CurrentUserService(IAuthenticationRepository authenticationRepository, IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
        _authenticationRepository = authenticationRepository;
    }

    public string UserPublicId
    {
        get
        {
            return _httpContextAccessor.HttpContext?
                .User
                .FindFirst(ClaimTypes.NameIdentifier)?
                .Value!;

        }
    }

    public string? Email =>
        _httpContextAccessor.HttpContext?
            .User
            .FindFirst(ClaimTypes.Email)?
            .Value;

    public string? Role =>
        _httpContextAccessor.HttpContext?
            .User
            .FindFirst(ClaimTypes.Role)?
            .Value;

    public bool IsAuthenticated =>
        _httpContextAccessor.HttpContext?.User?.Identity?.IsAuthenticated ?? false;


    private User? _cachedUser;

    public async Task<User> GetCurrentUserAsync()
    {
        if (_cachedUser != null)
            return _cachedUser;

        

        _cachedUser = await _authenticationRepository.GetByPublicIdAsync(UserPublicId);

        return _cachedUser;
    }
}