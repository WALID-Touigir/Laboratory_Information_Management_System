using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Reports.DTOs.laboratory;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.Controller
{
    [ApiController]
    [Route("api/laboratory/reports")]
    public class LaboratoryReportsController : ControllerBase
    {
        // Temporary until JWT authentication
        //private const string CurrentUserId = ;

        #region GET Lookups

        [HttpGet("lookups")]
        public ActionResult<ReportsLookupsDto> GetLookups()
        {
            return Ok(new ReportsLookupsDto());
            //{
            //    Products = MockDatabase.Products
            //    .Select(x => new LaboratoryLookupDto
            //    {
            //        Id = x.Id,
            //        Name = x.Name
            //    }).ToList(),

            //    AnalysisTypes = MockDatabase.AnalysisTypes
            //    .Select(x => new LaboratoryLookupDto
            //    {
            //        Id = x.Id,
            //        Name = x.Name
            //    }).ToList(),

            //    Laboratories = MockDatabase.Laboratories
            //    .Select(x => new LaboratoryLookupDto
            //    {
            //        Id = x.Id,
            //        Name = x.Name
            //    }).ToList()
            //        });
          }
        
        #endregion

        #region GET Dashboard
        [HttpGet("dashboard")]
        public ActionResult<LaboratoryReportsDashboardDTO> GetDashboard(
            [FromQuery] ReportsDashboardRequestDto request)
        {
            //var samples = MockDatabase.SampleActions.AsEnumerable();

            //// Only completed or rejected analyses belong to Reports
            //samples = samples.Where(x => x.Status == enRequestStatus.Completed || x.Status == enRequestStatus.Rejected);

            //#region Filters

            //if (request.FromDate.HasValue)
            //{
            //    samples = samples.Where(x => DateOnly.FromDateTime(x.UpdatedAt.Value) >= request.FromDate.Value);
            //}

            //if (request.ToDate.HasValue)
            //{
            //    samples = samples.Where(x => DateOnly.FromDateTime(x.UpdatedAt.Value) <= request.ToDate.Value);
            //}

            //if (request.ProductId.HasValue)
            //{
            //    samples = samples.Where(x => x.ProductId == request.ProductId.Value);
            //}

            //if (request.AnalysisTypeId.HasValue)
            //{
            //    samples = samples.Where(x => x.AnalysisTypeId == request.AnalysisTypeId.Value);
            //}

            //if (request.LaboratoryId.HasValue)
            //{
            //    samples = samples.Where(x => x.LaboratoryId == request.LaboratoryId.Value);
            //}

            //var filteredSamples = samples.ToList();

            //#endregion

            //var response = new LaboratoryReportsDashboardDTO();

            //#region Completed Analyses Per Day

            //response.CompletedAnalyses = filteredSamples
            //    .GroupBy(x => DateOnly.FromDateTime(x.UpdatedAt.Value))
            //    .OrderBy(x => x.Key)
            //    .Select(x => new DailyCompletedAnalysisDto
            //    {
            //        Date = x.Key,
            //        CompletedCount = x.Count(s => s.Status == enRequestStatus.Completed)
            //    })
            //    .ToList();

            //#endregion

            //#region Most Requested Analysis Types

            //response.AnalysisTypes = filteredSamples
            //    .GroupBy(x => new
            //    {
            //        x.AnalysisTypeId,
            //        x.AnalysisTypeName
            //    })
            //    .Select(x => new AnalysisTypeStatisticDto
            //    {
            //        AnalysisTypeId = x.Key.AnalysisTypeId,
            //        AnalysisTypeName = x.Key.AnalysisTypeName,
            //        RequestCount = x.Count()
            //    })
            //    .OrderByDescending(x => x.RequestCount)
            //    .ToList();

            //#endregion

            //#region Product Distribution

            //var totalSamples = filteredSamples.Count;

            //response.ProductDistribution = filteredSamples
            //    .GroupBy(x => new
            //    {
            //        x.ProductId,
            //        x.ProductName
            //    })
            //    .Select(x => new ProductDistributionDto
            //    {
            //        ProductId = x.Key.ProductId,
            //        ProductName = x.Key.ProductName,
            //        SampleCount = x.Count(),
            //        Percentage = totalSamples == 0
            //            ? 0
            //            : Math.Round(
            //                (decimal)x.Count() * 100 / totalSamples,
            //                2)
            //    })
            //    .OrderByDescending(x => x.SampleCount)
            //    .ToList();

            //#endregion

            return Ok(new LaboratoryReportsDashboardDTO());
        }

        #endregion

        #region GET Report Archive

        [HttpGet("archive")]
        public ActionResult<ReportArchiveResponseDto> GetArchive(
     [FromQuery] ReportArchiveRequestDto request)
        {
            //var query = MockDatabase.SampleActions.AsQueryable();

            ////--------------------------------------------------
            //// Only completed and rejected reports
            ////--------------------------------------------------

            //query = query.Where(x =>
            //    x.Status == enRequestStatus.Completed ||
            //    x.Status == enRequestStatus.Rejected);

            ////--------------------------------------------------
            //// Search
            ////--------------------------------------------------

            //if (!string.IsNullOrWhiteSpace(request.Search))
            //{
            //    var search = request.Search.Trim().ToLower();

            //    query = query.Where(x =>
            //        x.Id.ToLower().Contains(search) ||
            //        x.ProductName.ToLower().Contains(search) ||
            //        x.AnalysisTypeName.ToLower().Contains(search));
            //}

            ////--------------------------------------------------
            //// Filters
            ////--------------------------------------------------

            //if (request.ProductId.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.ProductId == request.ProductId.Value);
            //}

            //if (request.AnalysisTypeId.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.AnalysisTypeId == request.AnalysisTypeId.Value);
            //}

            //if (request.LaboratoryId.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.LaboratoryId == request.LaboratoryId.Value);
            //}

            //if (request.Status.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.Status == request.Status.Value);
            //}

            //if (request.FromDate.HasValue)
            //{
            //    query = query.Where(x =>
            //        DateOnly.FromDateTime(x.UpdatedAt!.Value) >= request.FromDate.Value);
            //}

            //if (request.ToDate.HasValue)
            //{
            //    query = query.Where(x =>
            //        DateOnly.FromDateTime(x.UpdatedAt!.Value) <= request.ToDate.Value);
            //}

            ////--------------------------------------------------
            //// Default ordering (Newest first)
            ////--------------------------------------------------

            //query = query
            //    .OrderByDescending(x => x.UpdatedAt);

            ////--------------------------------------------------
            //// Pagination
            ////--------------------------------------------------

            //var totalRecords = query.Count();

            //var reports = query
            //    .Skip((request.Page - 1) * request.PageSize)
            //    .Take(request.PageSize)
            //    .Select(x => new ReportArchiveItemDto
            //    {
            //        RequestId = x.Id,

            //        ProductName = x.ProductName,

            //        AnalysisTypeName = x.AnalysisTypeName,

            //        CompletedDate = x.UpdatedAt!.Value,

            //        ProcessingTime = x.UpdatedAt.Value - x.ReceptionDate!.Value,

            //        Status = x.Status
            //    })
            //    .ToList();

            return Ok(new ReportArchiveResponseDto
            {
                Reports = new List<ReportArchiveItemDto> { },

                Pagination = new PaginationDto
                {
                    Page = request.Page,
                    PageSize = request.PageSize,
                    TotalRecords = 10,
                    TotalPages = (int)Math.Ceiling(10 / (double)request.PageSize)
                }
            });
        }

        #endregion

        #region GET Report Details

        [HttpGet("{requestId}")]
        public ActionResult<LaboratoryReportDetailsDto> GetDetails(
            string requestId)
        {

            var dto = new LaboratoryReportDetailsDto { };

            return Ok(dto);
        }

        #endregion

        #region GET Certificate

        [HttpGet("{requestId}/certificate")]
        public IActionResult DownloadCertificate(
            string requestId)
        {
            //var sample = MockDatabase.SampleActions
            //.FirstOrDefault(x => x.Id == requestId);

            //if (sample == null)
            //    return NotFound();

            //// ============================================
            //// TODO (Database Version)
            ////
            //// Generate Certificate PDF.
            ////
            //// File Name:
            //// REQ-2026-0005.pdf
            ////
            //// Return:
            //// return File(pdfBytes,
            //// "application/pdf",
            //// $"{requestId}.pdf");
            //// ============================================

            var pdfBytes = System.Text.Encoding.UTF8.GetBytes(
                   $"Mock PDF Report for {10}");

            return File(
                pdfBytes,
                "application/pdf",
                $"{10}.pdf");
        }

        #endregion

        #region GET Export

        [HttpGet("export")]
        public IActionResult Export(
            [FromQuery] ExportReportsRequestDto request)
        {
            // TODO

            // Apply filters

            // Generate CSV / Excel

            // Return File()

            throw new NotImplementedException();
        }

        #endregion
    }
}