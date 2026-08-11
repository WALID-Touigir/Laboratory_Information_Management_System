using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_Application.Common.DTOs;
using LIMS_Application.ReceiveSamples.DTOs;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory
{
    [ApiController]
    [Route("api/laboratory/enter-results")]
    public class EnterResultsController : ControllerBase
    {
        // Temporary until JWT authentication
        private const string CurrentUserId = "1";

        #region GET Queue

        [HttpGet("queue")]
        public ActionResult<EnterResultsQueueResponseDto> GetQueue([FromQuery] EnterResultsQueueRequestDto request)
        {
            //var query = MockDatabase.SampleActions.AsQueryable();

            //// Only samples already received or currently in progress
            //query = query.Where(x =>
            //    x.Status == enRequestStatus.Received ||
            //    x.Status == enRequestStatus.InProgress);

            //if (!string.IsNullOrWhiteSpace(request.Search))
            //{
            //    var search = request.Search.Trim().ToLower();

            //    query = query.Where(x =>
            //        x.Id.ToLower().Contains(search) ||
            //        x.ProductName.ToLower().Contains(search) ||
            //        x.AnalysisTypeName.ToLower().Contains(search));
            //}

            //if (request.ProductId.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.ProductId == request.ProductId.Value);
            //}

            //if (request.Priority.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.Priority == request.Priority.Value);
            //}

            //var totalRecords = query.Count();

            //var samples = query
            //    .OrderByDescending(x => x.ReceptionDate)
            //    .Skip((request.Page - 1) * request.PageSize)
            //    .Take(request.PageSize)
            //    .Select(x => new EnterResultsQueueItemDto
            //    {
            //        RequestId = x.Id,
            //        ProductName = x.ProductName,
            //        ProductPhaseName = x.ProductPhaseName,
            //        AnalysisTypeName = x.AnalysisTypeName,
            //        Priority = x.Priority,
            //        RequestDate = x.RequestDate
            //    })
            //    .ToList();

            return Ok(new EnterResultsQueueResponseDto
            {
                Samples = new List<EnterResultsQueueItemDto> { },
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

        #region GET Worksheet

        [HttpGet("{requestId}")]
        public ActionResult<EnterResultsWorksheetDto> GetWorksheet(string requestId)
        {
            //var sample = MockDatabase.SampleActions
            //    .FirstOrDefault(x => x.Id == requestId);

            //if (sample == null)
            //    return NotFound();

            //var parameters = MockDatabase.AnalysisParameters
            //    .Where(x => x.AnalysisTypeId == sample.AnalysisTypeId)
            //    .OrderBy(x => x.DisplayOrder)
            //    .Select(x => new WorksheetParameterDto
            //    {
            //        ParameterId = x.Id,
            //        ParameterName = x.Name,
            //        Unit = x.UnitSymbole,
            //        MinimumValue = x.MinimumValue,
            //        MaximumValue = x.MaximumValue,
            //        ResultValue = null // TODO load existing result later
            //    })
            //    .ToList();

            return Ok(new EnterResultsWorksheetDto
            {
                Header = new WorksheetHeaderDto
                {
                    RequestId = "",
                    ProductName =" sample.ProductName",
                    ProductPhaseName = "sample.ProductPhaseName",
                    AnalysisTypeName = "sample.AnalysisTypeName",
                    CollectionPointName =" sample.CollectionPointName",
                    Priority = enRequestPriority.High,
                    RequestDate = DateTime.UtcNow
                },
                Parameters = new List<WorksheetParameterDto> { }
            });
        }

        #endregion

        #region POST Save / Complete

        [HttpPost("{requestId}")]
        public ActionResult<OperationResultDto> SubmitResults(string requestId,[FromBody] SubmitAnalysisResultsRequestDto request)
        {
            //var sample = MockDatabase.SampleActions.FirstOrDefault(x => x.Id == requestId);

            //if (sample == null)
            //{
            //    return NotFound(new OperationResultDto
            //    {
            //        Success = false,
            //        Message = "Sample request not found."
            //    });
            //}

            //if (sample.Status != enRequestStatus.Received && sample.Status != enRequestStatus.InProgress)
            //{
            //    return Unauthorized(new OperationResultDto
            //    {
            //        Success = false,
            //        Message = "Only received or in-progress samples can accept results."
            //    });
            //}

            //// =====================================================
            //// TODO (Database Version)
            //// Save each result into AnalysisResults table.
            //// =====================================================

            //foreach (var result in request.Results)
            //{
            //    // Save or update AnalysisResult
            //}

            //sample.UpdatedAt = DateTime.UtcNow;
            //sample.UpdatedBy = CurrentUserId;

            //if (!request.CompleteAnalysis)
            //{
            //    sample.Status = enRequestStatus.InProgress;

            //    return Ok(new OperationResultDto
            //    {
            //        Success = true,
            //        Message = "Results saved successfully."
            //    });
            //}

            //// =====================================================
            //// TODO (Database Version)
            //// Validate all parameters against min/max values.
            //// Determine approvals.
            //// Generate report if needed.
            //// Analyst FullName from the JWT
            //// =====================================================

            //sample.Status = enRequestStatus.Completed;

            return Ok(new OperationResultDto
            {
                Success = true,
                Message = "Analysis completed successfully."
            });
        }

        #endregion
    }
}