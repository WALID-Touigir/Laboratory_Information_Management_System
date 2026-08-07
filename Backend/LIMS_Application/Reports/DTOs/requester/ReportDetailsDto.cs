using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs.requester
{
    public class ReportDetailsDto : ReportBaseDto
    {
        public string ProductPhaseName { get; set; } = string.Empty;

        public string RequesterName { get; set; } = string.Empty;

        public string ResultsSummary { get; set; } = string.Empty;

        public List<ReportParameterDto> Parameters { get; set; } = new();
    }

    public class ReportParameterDto
    {
        public string ParameterName { get; set; } = string.Empty;

        public string Result { get; set; } = string.Empty;

        public string ReferenceRange { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;
    }
}
