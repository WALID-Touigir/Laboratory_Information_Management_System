using LIMS_API.Controllers.Common;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.ReceiveSamples.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Laboratory
{
    [ApiController]
    [Route("api/laboratory/receive-samples")]
    [Authorize(Roles = "Laboratory")]

    public class ReceiveSamplesController : BaseApiController
    {
        private readonly IReceiveSampleService _receiveSampleService;

        public ReceiveSamplesController(IReceiveSampleService receiveSampleService)
        {
            _receiveSampleService = receiveSampleService;
        }

        //==========================================================
        // GET api/laboratory/receive-samples
        //==========================================================

        [HttpGet]
        public async Task<ActionResult<ReceiveSamplesResponseDto>> GetReceiveSamples([FromQuery] ReceiveSamplesRequestDto request)
        {
            var result = await _receiveSampleService.GetReceiveSamplesAsync(request);

            return HandleResult(result);

        }

        //==========================================================
        // POST api/laboratory/receive-samples/{requestId}
        //==========================================================

        [HttpPost("{requestNumber}")]
        public async Task<ActionResult<OperationResultDto>> ProcessSample(string requestNumber , [FromBody] ReceiveSampleActionRequestDto request)
        {
            var result = await _receiveSampleService.ProcessSampleAsync(requestNumber, request);

            return HandleResult(result);
        }
    }
}