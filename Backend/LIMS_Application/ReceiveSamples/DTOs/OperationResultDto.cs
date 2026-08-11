using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.ReceiveSamples.DTOs
{

    public class OperationResultDto
    {
        public bool Success { get; set; }

        public string Message { get; set; } = string.Empty;
    }
}
