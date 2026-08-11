using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.ReceiveSamples.DTOs
{

    public class ReceiveSampleActionRequestDto
    {
        // Receive or Reject
        public enRequestStatus Status { get; set; }
        public string? Observation { get; set; }
    }
}
