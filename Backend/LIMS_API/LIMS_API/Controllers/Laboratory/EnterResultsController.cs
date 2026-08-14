using LIMS_API.Controllers.Common;
using LIMS_Application.Common.DTOs;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.Submitting_Results.DTOs;
using LIMS_Application.Submitting_Results.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Laboratory
{
    [ApiController]
    [Route("api/laboratory/enter-results")]
    [Authorize(Roles = "laboratory")]

    public class EnterResultsController : BaseApiController
    {
        private readonly ISubmittingResultsService _enterResultsService;

        public EnterResultsController(ISubmittingResultsService enterResultsService)
        {
            _enterResultsService = enterResultsService;
        }

        //==========================================================
        // GET QUEUE
        //==========================================================

        [HttpGet("queue")]
        public async Task<ActionResult<QueueSearchResponseDto>> GetQueue([FromQuery] QueueSearchRequestDto request)
        {
            var result = await _enterResultsService.GetQueueAsync(request);

            return HandleResult(result);

        }

        //==========================================================
        // GET WORKSHEET
        //==========================================================

        [HttpGet("{requestNumber}")]
        public async Task<ActionResult<WorksheetDto>> GetWorksheet(string requestNumber)
        {
            var result = await _enterResultsService.GetWorksheetAsync(requestNumber);

            return HandleResult(result);
        }

        //==========================================================
        // POST SAVE / COMPLETE RESULTS
        //==========================================================

        [HttpPost("{requestNumber}")]
        public async Task<ActionResult<OperationResultDto>> SubmitResults(string requestNumber, [FromBody] SubmitAnalysisResultsRequestDto request)
        {
            var result = await _enterResultsService.SubmitResultsAsync(requestNumber, request);


            return HandleResult(result);
        }
    }
}