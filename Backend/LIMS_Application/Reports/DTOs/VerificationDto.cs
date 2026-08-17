using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs
{
    public class VerificationDto
    {
        public string RequestNumber { get; set; } = string.Empty;
        public DateTime IssuedDate { get; set; } 
        public bool IsVerified { get; set; }
    }
}
