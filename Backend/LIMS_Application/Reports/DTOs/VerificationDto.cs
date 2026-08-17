using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs
{
    public class VerificationDto
    {
        string RequestNumber { get; set; } = string.Empty;
        DateTime IssuedDate { get; set; } 
        bool IsVerified { get; set; }
    }
}
