using LIMS_Application.Reports.DTOs;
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

        [HttpGet("requester")]
        [Authorize(Roles = "Requester")]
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

        [HttpGet("requester/{requestNumber}")]
        [Authorize(Roles = "Requester")]
        public async Task<ActionResult<ReportDetailsDto>> GetRequesterReportById(string requestNumber)
        {
            var result = await _requesterReports.GetReportByIdAsync(requestNumber);

            return HandleResult(result);
        }

        [HttpGet("verifyDocument")]
        [AllowAnonymous] 
        public async Task<ActionResult<VerificationDto>> VerifyReport([FromQuery]string token)
        {
            var result = await _requesterReports.VerifyReport(token);

            return HandleResult(result);
        }



        [HttpGet("requester/{requestNumber}/certificate")]
        [Authorize(Roles = "Requester")]
        public async Task<IActionResult> DownloadRequesterCertificate(string requestNumber)
        {
            var result = await _requesterReports.DownloadPdfAsync(requestNumber);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return File(result.Value! , "application/pdf", $"{requestNumber}.pdf");
        }










        // =====================================================
        // LABORATORY
        // =====================================================

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/lookups")]
        public async Task<ActionResult<ReportsLookupsDto>> GetLookups()
        {
            var result = await _laboratoryReports.GetLaboratoryLookupsAsync();

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/dashboard")]
        public async Task<ActionResult<LaboratoryReportsDashboardDTO>> GetDashboard([FromQuery] ReportsDashboardRequestDto request)
        {
            var result = await _laboratoryReports.GetLaboratoryReportDashboardAsync(request);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/archive")]
        public async Task<ActionResult<ReportArchiveResponseDto>> GetArchive([FromQuery] ReportArchiveRequestDto request)
        {
            var result = await _laboratoryReports.GetLaboratoryArchiveAsync(request);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/{id}")]
        public async Task<ActionResult<ReportDetailsDto>> GetLaboratoryReport(string id)
        {
            var result = await _laboratoryReports.GetReportByIdAsync(id);

            return HandleResult(result);
        }

        [Authorize(Roles = "Laboratory")]
        [HttpGet("laboratory/{requestNumber}/certificate")]
        public async Task<IActionResult> DownloadLaboratoryCertificate(string requestNumber)
        {
            var result = await _laboratoryReports.DownloadPdfAsync(requestNumber);

            if (result.IsFailure)
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Unauthorized => Unauthorized(result.Error),
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };

            return File(result.Value!, "application/pdf", $"{requestNumber}.pdf");
        }

        /* //[Authorize(Roles = "Laboratory")]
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

             return File(result.Value, "application/octet-stream", "Reports.xlsx");
         }*/
    }
}