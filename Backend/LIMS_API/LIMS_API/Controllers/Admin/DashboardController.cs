using LIMS_API.Controllers.Admin.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        // GET: api/dashboard/admin
        [HttpGet("admin")]
        public ActionResult<AdminDashboardResponse> GetAdminDashboard()
        {
            // TODO: Replace with Application Layer

            var response = new AdminDashboardResponse
            {
                TotalRequests = 156,
                PendingRequests = 18,
                InProgressRequests = 42,
                CompletedRequests = 90,
                RejectedRequests = 6,

                TotalUsers = 12,
                TotalLaboratories = 4,
                TotalProducts = 15,

                LastSynchronization = DateTime.UtcNow
            };

            return Ok(response);
        }
    }
}