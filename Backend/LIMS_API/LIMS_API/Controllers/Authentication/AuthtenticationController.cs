using System.Net;
using System.Security.Claims;
using Azure.Core;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Authentication.Infrastructure;
using LIMS_API.Controllers.Common;
using LIMS_Application.Authentication.DTOs;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Authentication
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : BaseApiController
    {
        private readonly IUserService _userService;
        private readonly IAuthenticationService _authService;

        public AuthController(IUserService userService, IAuthenticationService authenticationService)
        {
            _userService = userService;
            _authService = authenticationService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
           var result = await _authService.LoginAsync(request);

            return HandleResult(result);
        }

        // POST: api/auth/logout
        [HttpPost("logout")]
        [Authorize]
        public async Task<ActionResult<LogoutResponse>> Logout()
        {

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var result = await _authService.LogoutAsync(userId!);
            return HandleResult(result);

        }

        // POST: api/auth/refresh-token
        [HttpPost("refresh-token")]
        public async Task<ActionResult<RefreshTokenResponse>> RefreshToken([FromBody] RefreshTokenRequest request)
        {

            var result = await _authService.RefreshTokenAsync(request);
            return HandleResult(result);

        }

        // GET: api/auth/me
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> Me()
        {

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var result = await _userService.GetByPublicID(userId!);

            return HandleResult(result);

        }

        [HttpPut("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> UpdateProfile(UpdateProfileRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var result = await _userService.UpdateProfileAsync(userId, request);

            return HandleResult(result);

        }
    }
}