using LIMS_API.Controllers.Laboratory.DTOs;
using LIMS_Application.Common.DTOs;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.Controller
{
    [ApiController]
    [Route("api/laboratory/receive-samples")]
    public class ReceiveSamplesController : ControllerBase
    {
        // Temporary until JWT authentication
        private const int CurrentLaboratoryId = 1;
        private const string CurrentUserId = "1";

        //==========================================================
        // GET api/laboratory/receive-samples
        //==========================================================
        [HttpGet]
        public ActionResult<ReceiveSamplesResponseDto> GetReceiveSamples([FromQuery] ReceiveSamplesRequestDto request)
        {
            //var query = MockDatabase.SampleRequests.AsEnumerable();

            //// Only pending reception samples
            //query = query.Where(x =>x.Status == enRequestStatus.PendingReception);

            //// Search
            //if (!string.IsNullOrWhiteSpace(request.Search))
            //{
            //    var search = request.Search.Trim();

            //    query = query.Where(x =>
            //        x.Id.Contains(search, StringComparison.OrdinalIgnoreCase) ||
            //        x.ProductName.Contains(search, StringComparison.OrdinalIgnoreCase) ||
            //        x.AnalysisTypeName.Contains(search, StringComparison.OrdinalIgnoreCase));
            //}

            //// Product filter
            //if (request.ProductId.HasValue)
            //{
            //    query = query.Where(x =>
            //        x.ProductId == request.ProductId.Value);
            //}

            //var totalRecords = query.Count();

            //var totalPages = (int)Math.Ceiling(
            //    totalRecords / (double)request.PageSize);

            //var samples = query
            //    .OrderByDescending(x => x.RequestDate)
            //    .Skip((request.Page - 1) * request.PageSize)
            //    .Take(request.PageSize)
            //    .Select(x => new ReceiveSampleTableItemDto
            //    {
            //        RequestId = x.Id,
            //        ProductName = x.ProductName,
            //        ProductPhaseName = x.ProductPhaseName,
            //        AnalysisTypeName = x.AnalysisTypeName,
            //        Priority = x.Priority,
            //        RequestDate = x.RequestDate,
            //        Status = x.Status
            //    })
            //    .ToList();

            return Ok(new ReceiveSamplesResponseDto
            {
                //Samples = samples,
                //Pagination = new PaginationDto
                //{
                //    Page = request.Page,
                //    PageSize = request.PageSize,
                //    TotalPages = totalPages,
                //    TotalRecords = totalRecords
                //}
            });
        }

        //==========================================================
        // POST api/laboratory/receive-samples/{requestId}
        //==========================================================

        [HttpPost("{requestId}")]
        public ActionResult<OperationResultDto> ProcessSample(
    string requestId,
    [FromBody] ReceiveSampleActionRequestDto request)
        {
            //var sampleRequest = MockDatabase.SampleRequests
            //    .FirstOrDefault(x => x.Id == requestId);

            //if (sampleRequest == null)
            //{
            //    return NotFound(new OperationResultDto
            //    {
            //        Success = false,
            //        Message = "Sample request not found."
            //    });
            //}

            //// Only samples awaiting reception can be processed
            //if (sampleRequest.Status != enRequestStatus.PendingReception)
            //{
            //    return Conflict(new OperationResultDto
            //    {
            //        Success = false,
            //        Message = "Only samples awaiting reception can be processed."
            //    });
            //}


            //sampleRequest.Status = enRequestStatus.Received; // just currently 
            //var sampleReceive = new SampleActionDTO(sampleRequest);


            //// Audit fields
            //sampleReceive.LaboratoryId = CurrentLaboratoryId;
            //sampleReceive.ReceptionDate = DateTime.UtcNow;
            //sampleReceive.UpdatedAt = DateTime.UtcNow;
            //sampleReceive.UpdatedBy = CurrentUserId;

            //switch (request.Status)
            //{
            //    case enRequestStatus.Received:

            //        sampleReceive.Status = enRequestStatus.Received;
            //        sampleReceive.ReceptionObservation = request.Observation;
            //        sampleReceive.RejectionReason = null;

            //        return Ok(new OperationResultDto
            //        {
            //            Success = true,
            //            Message = "Sample received successfully."
            //        });

            //    case enRequestStatus.Rejected:

            //        sampleReceive.Status = enRequestStatus.Rejected;
            //        sampleReceive.ReceptionObservation = null;
            //        sampleReceive.RejectionReason = request.Observation;

            //        return Ok(new OperationResultDto
            //        {
            //            Success = true,
            //            Message = "Sample rejected successfully."
            //        });

            //    default:

            //}
                    return BadRequest(new OperationResultDto
                    {
                        Success = false,
                        Message = "Invalid sample action."
                    });
        }


    }
}