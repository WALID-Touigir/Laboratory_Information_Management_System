using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Submitting_Results.DTOs
{

    public class WorksheetDto
    {
        public WorksheetHeaderDto Header { get; set; } = new();

        public List<WorksheetParameterDto> Parameters { get; set; } = new();
    }

    public class WorksheetHeaderDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public DateTime RequestDate { get; set; }
    }

    public class WorksheetParameterDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public decimal? ResultValue { get; set; }
    }

}
