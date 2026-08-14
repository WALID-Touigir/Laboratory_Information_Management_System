using LIMS_API.Controllers.Common;
using LIMS_Application.Dashboard.DTOs;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Dashboards
{
    [ApiController]
    [Route("api/dashboard")]
    [Authorize]
    public class DashboardController : BaseApiController
    {
        private readonly IDashboardService _service;

        public DashboardController(IDashboardService service)
        {
            _service = service;
        }

        [HttpGet("admin")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<AdminDashboardResponse>> GetAdminDashboard()
        {
            var result = await _service.GetAdminDashboardAsync();

            return HandleResult(result);

        }

        [HttpGet("laboratory")]
        [Authorize(Roles = "laboratory")]

        public async Task<ActionResult<LaboratoryDashboardResponse>> GetLaboratoryDashboard(
            [FromQuery] LaboratoryDashboardRequest request)
        {
            var result = await _service.GetLaboratoryDashboardAsync(request);

            return HandleResult(result);

        }

        [HttpGet("requester")]
        [Authorize(Roles = "Requester")]

        public async Task<ActionResult<RequesterDashboardResponse>> GetRequesterDashboard()
        {
            var result = await _service.GetRequesterDashboardAsync();

            return HandleResult(result);

        }
    }
}