using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Users.DTOs;

namespace LIMS_Application.Authentication.DTOs
{

    public class LoginResponse
    {
        public string AccessToken { get; set; } = null!;
        public string RefreshToken { get; set; } = null!;
        public UserDto User { get; set; } = null!;
    }
}
