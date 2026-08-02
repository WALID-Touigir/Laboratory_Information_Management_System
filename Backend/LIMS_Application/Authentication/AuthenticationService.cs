using LIMS_Application.Authentication.DTOs;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Authentication
{
    public class AuthenticationService : IAuthenticationService
    {
        private readonly IAuthenticationRepository _repository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly IDatabaseContext _dbContext;
        private readonly IJwtTokenGenerator _jwt;

        public AuthenticationService(
            IAuthenticationRepository repository,
            IDatabaseContext databaseContext,
            IPasswordHasher passwordHasher,
            IJwtTokenGenerator jwt)
        {
            _repository = repository;
            _dbContext = databaseContext;
            _passwordHasher = passwordHasher;
            _jwt = jwt;
        }

        public async Task<Result<LoginResponse>> LoginAsync(LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password) || !System.Net.Mail.MailAddress.TryCreate(request.Email, out _))
            {
                return Result<LoginResponse>.Failure("Email and Password are required.", Result.FailedReasonEnum.Validation);
            }

            var user = await _repository.GetByEmailAsync(request.Email);

            if (user == null)
            {
                return Result<LoginResponse>.Failure("Email or Password is invalid.", Result.FailedReasonEnum.Unauthorized);
            }

            if (!_passwordHasher.Verify(request.Password, user.PasswordHash))
            {
                return Result<LoginResponse>.Failure("Email or Password is invalid.",Result.FailedReasonEnum.Unauthorized);
            }

            if (!user.IsActive)
            {
                return Result<LoginResponse>.Failure("Your account is not active.",Result.FailedReasonEnum.Unauthorized);
            }

            var accessToken = _jwt.Generate(ConvertToDto(user));
            var refreshToken = _jwt.GenerateRefreshToken();

            var activeTokens = await _repository.GetActiveRefreshTokensAsync(user.Id);

            foreach (var token in activeTokens)
            {
                token.IsValid = false;
                token.ExpiresAt = DateTime.UtcNow;

                _repository.UpdateRefreshToken(token);
            }

            await _repository.AddRefreshTokenAsync(new RefreshToken
            {
                PublicId = user.PublicId,
                Token = refreshToken,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwt.Settings().RefreshTokenExpiryMinutes),
                IsValid = true
            });

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result<LoginResponse>.Failure(saveResult.Error!, saveResult.Reason);

            return Result<LoginResponse>.Success(new LoginResponse
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken,
                User = ConvertToDto(user)
            });
        }

        public async Task<Result<LogoutResponse>> LogoutAsync(string publicId)
        {
            var user = await _repository.GetByPublicIdAsync(publicId);

            if (user == null)
            {
                return Result<LogoutResponse>.Failure(
                    "User not found.",
                    Result.FailedReasonEnum.NotFound);
            }

            var token = await _repository.GetActiveRefreshTokenAsync(user.Id);

            if (token == null)
            {
                return Result<LogoutResponse>.Failure(
                    "User is not logged in.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            token.IsValid = false;
            token.ExpiresAt = DateTime.UtcNow;

            _repository.UpdateRefreshToken(token);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result<LogoutResponse>.Failure(saveResult.Error!, saveResult.Reason);

            return Result<LogoutResponse>.Success(new LogoutResponse
            {
                Success = true
            });
        }

        public async Task<Result<RefreshTokenResponse>> RefreshTokenAsync(RefreshTokenRequest request)
        {
            var storedToken = await _repository.GetRefreshTokenAsync(request.RefreshToken);

            if (storedToken == null)
            {
                return Result<RefreshTokenResponse>.Failure(
                    "Invalid refresh token.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            if (!storedToken.IsValid ||
                storedToken.ExpiresAt <= DateTime.UtcNow)
            {
                return Result<RefreshTokenResponse>.Failure(
                    "Refresh token has expired.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            var user = await _repository.GetByPublicIdAsync(storedToken.User.PublicId);

            if (user == null)
            {
                return Result<RefreshTokenResponse>.Failure(
                    "Authenticated user not found.",
                    Result.FailedReasonEnum.NotFound);
            }

            var activeTokens = await _repository.GetActiveRefreshTokensAsync(user.Id);

            foreach (var token in activeTokens)
            {
                token.IsValid = false;
                token.ExpiresAt = DateTime.UtcNow;

                _repository.UpdateRefreshToken(token);
            }

            var accessToken = _jwt.Generate(ConvertToDto(user));
            var refreshToken = _jwt.GenerateRefreshToken();

            await _repository.AddRefreshTokenAsync(new RefreshToken
            {
                PublicId = user.PublicId,
                Token = refreshToken,
                CreatedAt = DateTime.UtcNow,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwt.Settings().RefreshTokenExpiryMinutes),
                IsValid = true
            });

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result<RefreshTokenResponse>.Failure(saveResult.Error!, saveResult.Reason);

            return Result<RefreshTokenResponse>.Success(new RefreshTokenResponse
            {
                AccessToken = accessToken,
                RefreshToken = refreshToken
            });
        }

        private static UserDto ConvertToDto(User user)
        {
            return new UserDto
            {
                PublicId = user.PublicId,
                FullName = user.FullName,
                LaboratoryId = user.LaboratoryId!.Value,
                Email = user.Email,
                Role = user.Role,
                IsActive = user.IsActive,
                Title = user.Title,
                Department = user.Department
            };
        }


        public async Task<Result<UserDto>> GetCurrentUserAsync(string publicId)
        {
            var user = await _repository.GetByPublicIdAsync(publicId);

            if (user == null)
                return Result<UserDto>.Failure(
                    "Authenticated user not found.",
                    Result.FailedReasonEnum.NotFound);

            return Result<UserDto>.Success(ConvertToDto(user));
        }

    }
}