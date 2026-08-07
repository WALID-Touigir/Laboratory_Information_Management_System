using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs.requester
{

    public class ReportChartPointDto
    {
        public string Label { get; set; } = string.Empty;

        public int TotalReports { get; set; }

        public int CompletedReports { get; set; }

        public int RejectedReports { get; set; }
    }
}
