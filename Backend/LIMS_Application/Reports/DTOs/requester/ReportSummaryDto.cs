using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs.requester
{
    public class ReportSummaryDto
    {
        public int TotalReports { get; set; }

        public int CompletedReports { get; set; }

        public int PendingReports { get; set; }

        public int RejectedReports { get; set; }

        public double AverageTurnaroundHours { get; set; }

        public DateTime LastUpdated { get; set; }
    }
}
