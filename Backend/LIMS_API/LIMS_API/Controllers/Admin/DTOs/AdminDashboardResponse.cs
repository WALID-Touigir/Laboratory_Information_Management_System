namespace LIMS_API.Controllers.Admin.DTOs
{
    public class AdminDashboardResponse
    {
        public int TotalRequests { get; set; }

        public int PendingRequests { get; set; }

        public int InProgressRequests { get; set; }

        public int CompletedRequests { get; set; }

        public int RejectedRequests { get; set; }

        public int TotalUsers { get; set; }

        public int TotalLaboratories { get; set; }

        public int TotalProducts { get; set; }

        public DateTime LastSynchronization { get; set; }
    }
}