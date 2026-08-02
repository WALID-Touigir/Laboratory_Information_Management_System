using System;
using System.Collections.Generic;
using System.Text;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_Application.Users.DTOs;

namespace LIMS_Application.Authentication.Interfaces
{
    public interface IJwtTokenGenerator
    {
        public JwtSettings Settings();
        string Generate(UserDto user);
        string GenerateRefreshToken();
    }
}
