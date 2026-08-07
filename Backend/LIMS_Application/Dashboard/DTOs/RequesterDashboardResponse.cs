using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Dashboard.DTOs
{

    public class RequesterDashboardResponse
    {
        public RequesterDashboardKpisDto Kpis { get; set; } = new();

        public List<RequesterRecentRequestDto> RecentRequests { get; set; } = new();
    }


    public class RequesterDashboardKpisDto
    {
        public int PendingReception { get; set; }

        public int Received { get; set; }

        public int InProgress { get; set; }

        public int Completed { get; set; }

        public int Rejected { get; set; }
    }

    public class RequesterRecentRequestDto
    {
        public string Id { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhase { get; set; } = string.Empty;

        public string AnalysisType { get; set; } = string.Empty;

        public string Priority { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;

        public DateTime RequestDate { get; set; }
    }

}
