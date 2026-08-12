using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Completed__Analysis.DTOs
{

    public class CompletedAnalysesResponseDto
    {
        public List<CompletedAnalysisItemDto> Samples { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }

    public class CompletedAnalysisItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public DateTime RequestDate { get; set; }

        public DateTime CompletedDate { get; set; }

        public string ProcessingTime { get; set; } = null!;

        public enRequestStatus Status { get; set; }
    }

}
