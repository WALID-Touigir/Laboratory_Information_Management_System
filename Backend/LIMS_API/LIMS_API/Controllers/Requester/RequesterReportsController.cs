using global::LIMS_API.Controllers.Requester.Requester_DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
namespace LIMS_API.Controllers.Requester
{
  [ApiController]
    [Route("api/requester/reports")]
    [Authorize]
    public class RequesterReportsController : ControllerBase
    {
        /// <summary>
        /// Returns:
        /// - Summary cards
        /// - Charts
        /// - Reports table
        /// - Pagination
        /// </summary>
        [HttpGet]
        public ActionResult<RequestReportsDashboardDto> GetReports(
            [FromQuery] string? search,
            [FromQuery] int? productId,
            [FromQuery] int? analysisTypeId,
            [FromQuery] DateTime? fromDate,
            [FromQuery] DateTime? toDate,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var reports = MockDatabase.Reports.AsQueryable();

            //--------------------------------------------------
            // Search Filter
            //--------------------------------------------------

            if (!string.IsNullOrWhiteSpace(search))
            {
                reports = reports.Where(r =>
                    r.Id.Contains(search,
                        StringComparison.OrdinalIgnoreCase) ||
                    r.ReportNumber.Contains(search,
                        StringComparison.OrdinalIgnoreCase));
            }

            //--------------------------------------------------
            // Product Filter
            //--------------------------------------------------

            if (productId.HasValue)
            {
                var productName = MockDatabase.Products
                    .FirstOrDefault(x => x.Id == productId.Value)?
                    .Name;

                if (!string.IsNullOrWhiteSpace(productName))
                {
                    reports = reports.Where(r =>
                        r.ProductName == productName);
                }
            }

            //--------------------------------------------------
            // Analysis Filter
            //--------------------------------------------------

            if (analysisTypeId.HasValue)
            {
                var analysisName = MockDatabase.AnalysisTypes
                    .FirstOrDefault(x => x.Id == analysisTypeId.Value)?
                    .Name;

                if (!string.IsNullOrWhiteSpace(analysisName))
                {
                    reports = reports.Where(r =>
                        r.AnalysisTypeName == analysisName);
                }
            }

            //--------------------------------------------------
            // Date Filter
            //--------------------------------------------------

            if (fromDate.HasValue)
            {
                reports = reports.Where(r =>
                    r.RequestDate >= fromDate.Value);
            }

            if (toDate.HasValue)
            {
                reports = reports.Where(r =>
                    r.RequestDate <= toDate.Value);
            }

            //--------------------------------------------------
            // Pagination
            //--------------------------------------------------

            var totalRecords = reports.Count();

            var pagedReports = reports
                .OrderByDescending(r => r.RequestDate)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            //--------------------------------------------------
            // Dashboard DTO
            //--------------------------------------------------

            var response = new RequestReportsDashboardDto
            {
                Summary = MockDatabase.ReportSummary,

                Charts = MockDatabase.ReportCharts,

                Reports = pagedReports,

                Pagination = new PaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalRecords = totalRecords,
                    TotalPages =
                        (int)Math.Ceiling(
                            totalRecords / (double)pageSize)
                }
            };

            return Ok(response);
        }

        /// <summary>
        /// Returns full report details
        /// for View Report modal
        /// </summary>
        [HttpGet("{id}")]
        public ActionResult<ReportDetailsDto> GetById(string id)
        {
            var report = MockDatabase.ReportDetails
                .FirstOrDefault(r => r.Id == id);

            if (report == null)
            {
                return NotFound(
                    $"Report '{id}' was not found.");
            }

            return Ok(report);
        }

        /// <summary>
        /// Downloads official report PDF
        /// </summary>
        [HttpGet("{id}/pdf")]
        public IActionResult DownloadPdf(string id)
        {
            var report = MockDatabase.ReportDetails
                .FirstOrDefault(r => r.Id == id);

            if (report == null)
            {
                return NotFound();
            }

            //--------------------------------------------------
            // Mock PDF
            //--------------------------------------------------

            var pdfBytes = System.Text.Encoding.UTF8.GetBytes(
                $"Mock PDF Report for {report.ReportNumber}");

            return File(
                pdfBytes,
                "application/pdf",
                $"{report.ReportNumber}.pdf");
        }
    }
    
}
