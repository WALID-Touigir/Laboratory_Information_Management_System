using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;

namespace LIMS_Domain.Entities.Security
{
    public class RefreshToken : BaseEntity
    {
        public string PublicId { get; set; } = null!;

        public User User { get; set; } = null!;

        public string Token { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public DateTime ExpiresAt { get; set; }

        public bool IsValid { get; set; } = true;
    }
}
