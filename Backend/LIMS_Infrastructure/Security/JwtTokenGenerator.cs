using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_Application.Authentication.Interfaces;
using LIMS_Application.Users.DTOs;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;


namespace LIMS_API.Controllers.Authentication.Infrastructure
{
    public class JwtTokenGenerator : IJwtTokenGenerator
    {
        private readonly JwtSettings _settings;

        public JwtSettings Settings()
        {
            return _settings;
        }
        public JwtTokenGenerator(IOptions<JwtSettings> settings)
        {
            _settings = settings.Value;
            Console.WriteLine(_settings.Key);
        }

        public string Generate(UserDto user)
        {
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_settings.Key));

            var credentials = new SigningCredentials(key,SecurityAlgorithms.HmacSha256);

            var claims = new[]
            {
                new Claim(JwtRegisteredClaimNames.Sub, user.PublicId),
                new Claim(JwtRegisteredClaimNames.Email, user.Email),
                new Claim(JwtRegisteredClaimNames.Name, user.FullName),

                // ASP.NET Authorization
                new Claim(ClaimTypes.NameIdentifier, user.PublicId),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role.ToString())
            };

            var token = new JwtSecurityToken(
                issuer: _settings.Issuer,
                audience: _settings.Audience,
                claims: claims,
                expires: DateTime.UtcNow.AddMinutes(_settings.AccessTokenExpiryMinutes),
                signingCredentials: credentials);

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public string GenerateRefreshToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);

            return Convert.ToBase64String(bytes);
        }
    }

}
