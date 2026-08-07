using LIMS_Application.Dashboard.DTOs;
using LIMS_Application.Dashboard.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Dashboards
{
    [ApiController]
    [Route("api/dashboard")]
    public class DashboardController : ControllerBase
    {
        private readonly IDashboardService _service;

        public DashboardController(IDashboardService service)
        {
            _service = service;
        }

        [HttpGet("admin")]
        public async Task<ActionResult<AdminDashboardResponse>> GetAdminDashboard()
        {
            var result = await _service.GetAdminDashboardAsync();

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound =>
                        NotFound(result.Error),

                    Result.FailedReasonEnum.Forbidden =>
                        StatusCode(StatusCodes.Status403Forbidden, result.Error),

                    Result.FailedReasonEnum.Unauthorized =>
                        Unauthorized(result.Error),

                    _ =>
                        BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }

        [HttpGet("laboratory")]
        public async Task<ActionResult<LaboratoryDashboardResponse>> GetLaboratoryDashboard(
            [FromQuery] LaboratoryDashboardRequest request)
        {
            var result = await _service.GetLaboratoryDashboardAsync(request);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound =>
                        NotFound(result.Error),

                    Result.FailedReasonEnum.Forbidden =>
                        StatusCode(StatusCodes.Status403Forbidden, result.Error),

                    Result.FailedReasonEnum.Unauthorized =>
                        Unauthorized(result.Error),

                    _ =>
                        BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }

        [HttpGet("requester")]
        public async Task<ActionResult<RequesterDashboardResponse>> GetRequesterDashboard()
        {
            var result = await _service.GetRequesterDashboardAsync();

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound =>
                        NotFound(result.Error),

                    Result.FailedReasonEnum.Forbidden =>
                        StatusCode(StatusCodes.Status403Forbidden, result.Error),

                    Result.FailedReasonEnum.Unauthorized =>
                        Unauthorized(result.Error),

                    _ =>
                        BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }
    }
}