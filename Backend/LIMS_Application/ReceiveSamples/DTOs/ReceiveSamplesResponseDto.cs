using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.ReceiveSamples.DTOs
{

    public class ReceiveSamplesResponseDto
    {
        public List<ReceiveSampleTableItemDto> Samples { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }

    public class ReceiveSampleTableItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public DateTime RequestDate { get; set; }

        public enRequestStatus Status { get; set; }
    }
}
