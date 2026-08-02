using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Authentication.DTOs
{
    public class RefreshTokenResponse
    {
        public string AccessToken { get; set; } = string.Empty;

        public string RefreshToken { get; set; } = string.Empty;
    }
}
