using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Authentication.DTOs
{

    public class RefreshTokens
    {
        public string Id { get; set; } = Guid.NewGuid().ToString();

        public string UserId { get; set; } = string.Empty;

        public string Token { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime ExpiresAt { get; set; }

        public bool IsValid { get; set; } = true;
    }
}
