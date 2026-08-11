using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Reports.DTOs.requester
{

    public class ReportBaseDto
    {
        public string Id { get; set; } = string.Empty;

        public string ReportNumber { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public enRequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public DateTime? CompletionDate { get; set; }
    }

    public class ReportTableItemDto : ReportBaseDto
    {
    }


}
