namespace LIMS_API.Controllers.Authentication.DTO
{

    public class UpdateProfileRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string Department { get; set; } = "";
    }

    public class LoginRequest
    {
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
    }

    public class LoginResponse
    {
        public string AccessToken { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public UserDto User { get; set; } = null!;
    }
    public class LogoutResponse
    {
        public bool Success { get; set; }
    }
    public class RefreshTokenRequest
    {
        public string RefreshToken { get; set; } = string.Empty;
    }

    public class RefreshTokenResponse
    {
        public string AccessToken { get; set; } = string.Empty;

        public string RefreshToken { get; set; } = string.Empty;
    }
    public class UserCredentails
    {
        public string Id { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
        public bool IsActive { get; set; }

    }
    public class UserDto
    {
        public string Id { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public enRoles.enRole Role { get; set; } 
        public string Title { get; set; } = null!;
        public string? Department { get; set; }
        public bool IsActive { get; set; }
    }

    public class UpdateUserRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public enRoles.enRole Role { get; set; }
        public string Title { get; set; } = "";
        public string Department { get; set; } = "";
        public bool IsActive { get; set; }
    }

    public class CreateUserRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public enRoles.enRole Role { get; set; }
        public string Title { get; set; } = "";
        public string Department { get; set; } = "";
        public bool IsActive { get; set; }
    }

}
