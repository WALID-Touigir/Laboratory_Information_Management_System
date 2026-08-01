    using global::LIMS_API.Controllers.Requester_DTOs;
    using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Requester
{

    
    [ApiController]
    [Route("api/dashboard/requester")]
    public class RequesterDashboardController : ControllerBase
    {
        [HttpGet]
        public ActionResult<RequesterDashboardDto> GetDashboard()
        {
            var response = new RequesterDashboardDto
            {
                Kpis = new RequesterDashboardKpisDto
                {
                    PendingReception = 5,
                    Received = 3,
                    InProgress = 8,
                    Completed = 24,
                    Rejected = 2
                },

                RecentRequests = new List<RequesterRecentRequestDto>
            {
                new()
                {
                    Id = "RQ-2026-1001",
                    ProductName = "Whole Milk",
                    ProductPhase = "Reception",
                    BatchNumber = "BATCH-001",
                    AnalysisType = "Physico-Chemical Analysis",
                    Priority = "High",
                    Status = "In Progress",
                    RequestDate = DateTime.UtcNow.AddDays(-2)
                },

                new()
                {
                    Id = "RQ-2026-1002",
                    ProductName = "Cheddar Cheese",
                    ProductPhase = "Packaging",
                    BatchNumber = "BATCH-002",
                    AnalysisType = "Microbiological Analysis",
                    Priority = "Urgent",
                    Status = "Received",
                    RequestDate = DateTime.UtcNow.AddDays(-1)
                },

                new()
                {
                    Id = "RQ-2026-1003",
                    ProductName = "Yogurt",
                    ProductPhase = "Fermentation",
                    BatchNumber = "BATCH-003",
                    AnalysisType = "Fat Analysis",
                    Priority = "Normal",
                    Status = "Completed",
                    RequestDate = DateTime.UtcNow
                }
            }
            };

            return Ok(response);
        }
    }

    
}
