using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Submitting_Results.DTOs
{

    public class QueueSearchRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }

        public enRequestPriority? Priority { get; set; }
    }
}
