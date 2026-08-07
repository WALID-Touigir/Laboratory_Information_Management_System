using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_Application.Reports.DTOs.laboratory;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Application.Reports.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Common
{
    [ApiController]
    [Route("api/reports")]
    [Authorize]
    public class ReportsController : BaseApiController
    {
        private readonly IRequesterReportService _requesterReports;
        private readonly ILaboratoryReportService _laboratoryReports;

        public ReportsController(IRequesterReportService requesterReports,ILaboratoryReportService laboratoryReports)
        {
            _requesterReports = requesterReports;
            _laboratoryReports = laboratoryReports;
        }

        // =====================================================
        // REQUESTER
        // =====================================================

        [Authorize(Roles = "Requester")]
        [HttpGet("requester")]
        public async Task<ActionResult<RequesterReportDto>> GetRequesterReports(
            [FromQuery] string? search,
            [FromQuery] int? productId,
            [FromQuery] int? analysisTypeId,
            [FromQuery] DateTime? fromDate,
            [FromQuery] DateTime? toDate,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var result = await _requesterReports.GetReportsAsync(
                search,
                productId,
                analysisTypeId,
                fromDate,
                toDate,
                page,
                pageSize);

            return HandleResult(result);
        }

        [Authorize(Roles = "Requester")]
        [HttpGet("requester/{id}")]
        public async Task<ActionResult<ReportDetailsDto>> GetRequesterReportById(string id)
        {
            var result = await _requesterReports.GetReportByIdAsync(id);

            return HandleResult(result);
        }

        [Authorize(Roles = "Requester")]// pdf for what 
        [HttpGet("requester/{id}/pdf")]
        public async Task<IActionResult> DownloadRequesterPdf(string id)
        {
            var result = await _requesterReports.DownloadPdfAsync(id);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return File(
                result.Value,
                "application/pdf",
                $"{id}.pdf");
        }

        // =====================================================
        // LABORATORY
        // =====================================================

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/lookups")]
        public async Task<ActionResult<ReportsLookupsDto>> GetLookups()
        {
            var result = await _laboratoryReports.GetLookupsAsync();

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/dashboard")]
        public async Task<ActionResult<LaboratoryReportsDashboardDTO>> GetDashboard([FromQuery] ReportsDashboardRequestDto request)
        {
            var result = await _laboratoryReports.GetDashboardAsync(request);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/archive")]
        public async Task<ActionResult<ReportArchiveResponseDto>> GetArchive([FromQuery] ReportArchiveRequestDto request)
        {
            var result = await _laboratoryReports.GetArchiveAsync(request);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/{id}")]
        public async Task<ActionResult<LaboratoryReportDetailsDto>> GetLaboratoryReport(string id)
        {
            var result = await _laboratoryReports.GetDetailsAsync(id);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/{id}/certificate")]
        public async Task<IActionResult> DownloadCertificate(string id)
        {
            var result = await _laboratoryReports.DownloadCertificateAsync(id);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return File(
                result.Value,
                "application/pdf",
                $"{id}.pdf");
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/export")]
        public async Task<IActionResult> Export([FromQuery] ExportReportsRequestDto request)
        {
            var result = await _laboratoryReports.ExportAsync(request);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return File(result.Value,"application/octet-stream","Reports.xlsx");
        }
    }
}