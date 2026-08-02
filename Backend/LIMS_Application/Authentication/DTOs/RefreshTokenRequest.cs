using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Authentication.DTOs
{

    public class RefreshTokenRequest
    {
        public string RefreshToken { get; set; } = string.Empty;
    }
}
