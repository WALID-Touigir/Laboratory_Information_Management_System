using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;
using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Laboratory;

[ApiController]
[Route("api/laboratory/completed-analyses")]
public class CompletedAnalysesController : ControllerBase
{
    // Temporary until JWT authentication
    private const string CurrentUserId = "1";

    #region GET Lookups

    [HttpGet("lookups")]
    public ActionResult<CompletedAnalysisLookupDto> GetLookups()
    {
        return Ok(new CompletedAnalysisLookupDto
        {
            Products = MockDatabase.Products
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToList(),

            AnalysisTypes = MockDatabase.AnalysisTypes
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToList(),

            Laboratories = MockDatabase.Laboratories
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToList()
        });
    }

    #endregion

    #region GET Queue

    [HttpGet]
    public ActionResult<CompletedAnalysesResponseDto> GetCompletedAnalyses(
        [FromQuery] CompletedAnalysisQueryRequestDto request)
    {
        var query = MockDatabase.SampleActions.AsQueryable();

        //------------------------------------------
        // Only completed or rejected analyses
        //------------------------------------------

        query = query.Where(x => x.Status == RequestStatus.Completed);

        //------------------------------------------
        // Search
        //------------------------------------------

        if (!string.IsNullOrWhiteSpace(request.Search))
        {
            var search = request.Search.Trim().ToLower();

            query = query.Where(x =>
                x.Id.ToLower().Contains(search) ||
                x.ProductName.ToLower().Contains(search) ||
                x.AnalysisTypeName.ToLower().Contains(search));
        }

        //------------------------------------------
        // Filters
        //------------------------------------------

        if (request.ProductId.HasValue)
        {
            query = query.Where(x =>
                x.ProductId == request.ProductId);
        }

        if (request.AnalysisTypeId.HasValue)
        {
            query = query.Where(x =>
                x.AnalysisTypeId == request.AnalysisTypeId);
        }

        if (request.LaboratoryId.HasValue)
        {
            query = query.Where(x =>
                x.LaboratoryId == request.LaboratoryId);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(x =>
                x.Status == request.Status);
        }

        if (request.FromDate.HasValue)
        {
            query = query.Where(x =>
                x.UpdatedAt >= request.FromDate);
        }

        if (request.ToDate.HasValue)
        {
            query = query.Where(x =>
                x.UpdatedAt <= request.ToDate);
        }

        //------------------------------------------
        // Sorting
        //------------------------------------------

        query = (request.SortField, request.SortDirection) switch
        {
            (CompletedAnalysisSortField.RequestId,
             CompletedAnalysisSortDirection.Asc)
                => query.OrderBy(x => x.Id),

            (CompletedAnalysisSortField.RequestId,
             CompletedAnalysisSortDirection.Desc)
                => query.OrderByDescending(x => x.Id),

            (CompletedAnalysisSortField.ProductName,
             CompletedAnalysisSortDirection.Asc)
                => query.OrderBy(x => x.ProductName),

            (CompletedAnalysisSortField.ProductName,
             CompletedAnalysisSortDirection.Desc)
                => query.OrderByDescending(x => x.ProductName),

            (CompletedAnalysisSortField.ProcessingTime,
             CompletedAnalysisSortDirection.Asc)
                => query.OrderBy(x =>
                    x.UpdatedAt - x.ReceptionDate),

            (CompletedAnalysisSortField.ProcessingTime,
             CompletedAnalysisSortDirection.Desc)
                => query.OrderByDescending(x =>
                    x.UpdatedAt - x.ReceptionDate),

            (CompletedAnalysisSortField.Status,
             CompletedAnalysisSortDirection.Asc)
                => query.OrderBy(x => x.Status),

            (CompletedAnalysisSortField.Status,
             CompletedAnalysisSortDirection.Desc)
                => query.OrderByDescending(x => x.Status),

            (CompletedAnalysisSortField.CompletedDate,
             CompletedAnalysisSortDirection.Asc)
                => query.OrderBy(x => x.UpdatedAt),

            _
                => query.OrderByDescending(x => x.UpdatedAt)
        };

        //------------------------------------------

        var totalRecords = query.Count();

        var items = query
            .Skip((request.Page - 1) * request.PageSize)
            .Take(request.PageSize)
            .Select(x => new CompletedAnalysisItemDto
            {
                RequestId = x.Id,
                ProductName = x.ProductName,
                ProductPhaseName = x.ProductPhaseName,
                AnalysisTypeName = x.AnalysisTypeName,
                CollectionPointName = x.CollectionPointName,
                LaboratoryName = MockDatabase.Laboratories
                    .First(l => l.Id == x.LaboratoryId)
                    .Name,

                RequestDate = x.RequestDate,

                CompletedDate = x.UpdatedAt!.Value,


                ProcessingTime = (x.UpdatedAt.Value - x.ReceptionDate!.Value).ToString(@"hh\:mm\:ss"), // for no :  "processingTime": "22:00:00.0000002", 

                Status = x.Status
            })
            .ToList();

        return Ok(new CompletedAnalysesResponseDto
        {
            Samples = items,

            Pagination = new PaginationDto
            {
                Page = request.Page,
                PageSize = request.PageSize,
                TotalRecords = totalRecords,
                TotalPages = (int)Math.Ceiling(
                    totalRecords / (double)request.PageSize)
            }
        });
    }

    #endregion

    #region GET Details

    [HttpGet("{requestId}")]
    public ActionResult<CompletedAnalysisDetailsDto> GetDetails(
        string requestId)
    {
        var sample = MockDatabase.SampleActions
            .FirstOrDefault(x => x.Id == requestId);

        if (sample == null)
            return NotFound();

        var parameters =
            MockDatabase.AnalysisParameters
                .Where(x =>
                    x.AnalysisTypeId == sample.AnalysisTypeId)
                .OrderBy(x => x.DisplayOrder)
                .ToList();

        var results =
            MockDatabase.AnalysisResults
                .Where(x =>
                    x.RequestId == requestId)
                .ToList();

        var dto = new CompletedAnalysisDetailsDto
        {
            RequestId = sample.Id,

            ProductName = sample.ProductName,

            ProductPhaseName = sample.ProductPhaseName,

            AnalysisTypeName = sample.AnalysisTypeName,

            CollectionPointName = sample.CollectionPointName,

            LaboratoryName = MockDatabase.Laboratories
                .First(x => x.Id == sample.LaboratoryId)
                .Name,

            AnalystName = MockDatabase.Users
                .First(x => x.PublicId == sample.UpdatedBy)
                .FullName,

            Status = sample.Status,

            RequestDate = sample.RequestDate,

            ReceptionDate = sample.ReceptionDate!.Value,

            CompletedDate = sample.UpdatedAt!.Value,

            ProcessingTime = (sample.UpdatedAt!.Value - sample.ReceptionDate!.Value).TotalHours,

            LaboratoryObservation = sample.ReceptionObservation
        };

        foreach (var parameter in parameters)
        {
            var result = results.FirstOrDefault(x =>
                x.ParameterId == parameter.Id);

            dto.Parameters.Add(new CompletedParameterDto
            {
                ParameterId = parameter.Id,

                ParameterName = parameter.Name,

                Unit = parameter.Unit,

                MinimumValue = parameter.MinimumValue,

                MaximumValue = parameter.MaximumValue,

                ResultValue = result?.ResultValue,

                IsApproved =
                    result != null &&
                    result.ResultValue.HasValue &&
                    result.ResultValue.Value >= parameter.MinimumValue &&
                    result.ResultValue.Value <= parameter.MaximumValue
            });
        }

        return Ok(dto);
    }

    #endregion

    #region GET Certificate

    [HttpGet("{requestId}/certificate")]
    public IActionResult DownloadCertificate(
        string requestId)
    {
        var sample = MockDatabase.SampleActions
            .FirstOrDefault(x => x.Id == requestId);

        if (sample == null)
            return NotFound();

        // ============================================
        // TODO (Database Version)
        //
        // Generate Certificate PDF.
        //
        // File Name:
        // REQ-2026-0005.pdf
        //
        // Return:
        // return File(pdfBytes,
        // "application/pdf",
        // $"{requestId}.pdf");
        // ============================================

        var pdfBytes = System.Text.Encoding.UTF8.GetBytes(
               $"Mock PDF Report for {sample.Id}");

        return File(
            pdfBytes,
            "application/pdf",
            $"{sample.Id}.pdf");

        return Ok(new OperationResultDto
        {
            Success = true,
            Message = "Certificate generation is not yet implemented."
        });
    }

    #endregion
}