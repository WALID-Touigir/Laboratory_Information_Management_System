using System.Net;
using System.Security.Claims;
using Azure.Core;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Authentication.Infrastructure;
using LIMS_API.Infrastructure;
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
    public class AuthController : ControllerBase
    {

        private readonly JwtTokenGenerator _jwt;
        private readonly IUserService _userService;
        private readonly IAuthenticationService _authService;

        public AuthController(JwtTokenGenerator jwt, IUserService userService, IAuthenticationService authenticationService)
        {
            _jwt = jwt;
            _userService = userService;
            _authService = authenticationService;
        }

        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
           var result = await _authService.LoginAsync(request);
            if(result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        // POST: api/auth/logout
        [HttpPost("logout")]
        [Authorize]
        public async Task<ActionResult<LogoutResponse>> Logout()
        {

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var result = await _authService.LogoutAsync(userId!);
            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        // POST: api/auth/refresh-token
        [HttpPost("refresh-token")]
        public async Task<ActionResult<RefreshTokenResponse>> RefreshToken([FromBody] RefreshTokenRequest request)
        {

            var result = await _authService.RefreshTokenAsync(request);
            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        // GET: api/auth/me
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> Me()
        {

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var result = await _userService.GetByPublicID(userId!);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }

        [HttpPut("me")]
        [Authorize]
        public async Task<ActionResult<UserDto>> UpdateProfile(UpdateProfileRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var result = await _userService.UpdateProfileAsync(userId, request);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return Ok(result.Value);
        }
    }
}