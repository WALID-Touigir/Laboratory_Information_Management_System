using System.Net;
using System.Security.Claims;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Authentication.Infrastructure;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Authentication
{
    [ApiController]
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {

        private readonly JwtTokenGenerator _jwt;

        public AuthController(JwtTokenGenerator jwt)
        {
            _jwt = jwt;
        }

        [HttpPost("login")]
        public ActionResult<LoginResponse> Login([FromBody] LoginRequest request)
        {
            // Basic validation
            if (string.IsNullOrWhiteSpace(request.Email) ||
                string.IsNullOrWhiteSpace(request.Password))
            {
                return BadRequest("Email and Password are required.");
            }

            // Authenticate user
            var credentials = MockDatabase.UsersCredentails.FirstOrDefault(u =>
                u.Email.Equals(request.Email, StringComparison.OrdinalIgnoreCase) &&
                u.Password == request.Password);

            if (credentials == null)
            {
                return Unauthorized("Email or Password is invalid.");
            }

            if (!credentials.IsActive)
            {
                return Unauthorized("Your account is not active. Please contact your administrator.");
            }

            // Load user profile
            var user = MockDatabase.Users.FirstOrDefault(u => u.Id == credentials.Id);

            if (user == null)
            {
                return NotFound("User profile was not found.");
            }

            // Generate tokens
            var accessToken = _jwt.Generate(user);
            var refreshToken = _jwt.GenerateRefreshToken();

            // cancel previous Tokens
            var aciveTokens = MockDatabase.RefreshTokenTable.Where(x => x.UserId == user.Id && x.IsValid);

            foreach (var token in aciveTokens)
            {
                token.ExpiresAt = DateTime.UtcNow;
                token.IsValid = false;
            }

            // Save refresh token
            MockDatabase.RefreshTokenTable.Add(new RefreshToken
            {
                UserId = user.Id,
                Token = refreshToken,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwt.Settings.RefreshTokenExpiryMinutes),
                IsValid = true
            });

            // Response
            var response = new LoginResponse
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                User = user
            };

            return Ok(response);
        }

        // POST: api/auth/logout
        [HttpPost("logout")]
        [Authorize]
        public ActionResult<LogoutResponse> Logout()
        {
            var requesterId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(requesterId))
            {
                return Unauthorized();
            }

            var token = MockDatabase.RefreshTokenTable.FirstOrDefault(x =>x.UserId == requesterId &&x.IsValid);

            if (token == null)
                return Unauthorized();

            token.IsValid = false;
            token.ExpiresAt = DateTime.UtcNow;

            return Ok(new LogoutResponse
            {
                Success = true
            });
        }

        // POST: api/auth/refresh-token
        [HttpPost("refresh-token")]
        public ActionResult<RefreshTokenResponse> RefreshToken([FromBody] RefreshTokenRequest request)
        {


            var storedToken = MockDatabase.RefreshTokenTable.FirstOrDefault(x =>x.Token == request.RefreshToken);

            if (storedToken == null)
                return Unauthorized();

            if (!storedToken.IsValid || storedToken.ExpiresAt <= DateTime.UtcNow)
            {
                return Unauthorized();
            }

            var aciveTokens = MockDatabase.RefreshTokenTable.Where(x => x.UserId == storedToken.UserId && x.IsValid);
            
            foreach(var token in aciveTokens)
            {
                token.ExpiresAt =DateTime.UtcNow ;
                token.IsValid = false;
            }

            // Load user profile
            var user = MockDatabase.Users.FirstOrDefault(u => u.Id == storedToken.UserId);

            if (user == null)
            {
                return NotFound("No authenticated user found.");
            }

            var AccessToken = _jwt.Generate(user);
            var RefreshToken = _jwt.GenerateRefreshToken();

            // Save refresh token
            MockDatabase.RefreshTokenTable.Add(new RefreshToken
            {
                UserId = user.Id,
                Token = RefreshToken,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwt.Settings.RefreshTokenExpiryMinutes),
                IsValid = true
            });

            return Ok(new RefreshTokenResponse
            {
                AccessToken = AccessToken,
                RefreshToken = RefreshToken,
            });
        }

        // GET: api/auth/me
        [HttpGet("me")]
        [Authorize]
        public ActionResult<UserDto> Me()
        {
            var requesterId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(requesterId))
            {
                return Unauthorized();
            }

            var user = MockDatabase.Users.FirstOrDefault(u => u.Id == requesterId);

            if (user == null)
            {
                return NotFound("No authenticated user found.");
            }

            return Ok(user);
        }

        [HttpPut("me")]
        [Authorize]
        public ActionResult<UserDto> UpdateProfile(UpdateProfileRequest request)
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            var user = MockDatabase.Users.FirstOrDefault(x => x.Id == userId);

            if (user == null)
                return NotFound();

            // Everyone can update their own name
            user.FullName = request.FullName;

            // Only administrators can update these fields
            if (user.Role == enRoles.enRole.Administrator)
            {
                user.Email = request.Email;
                user.Department = request.Department;
            }

            return Ok(user);
        }
    }
}