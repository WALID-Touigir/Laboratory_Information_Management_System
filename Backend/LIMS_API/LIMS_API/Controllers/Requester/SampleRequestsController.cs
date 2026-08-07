using LIMS_API.Controllers.Common;
using LIMS_Application.Sample__Request.Interfaces;
using LIMS_Application.Sample__Requests.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers
{
    [ApiController]
    [Route("api/sample-requests")]
    public class SampleRequestsController : BaseApiController
    {
        private readonly ISampleRequestService _sampleRequestService;

        public SampleRequestsController(ISampleRequestService sampleRequestService)
        {
            _sampleRequestService = sampleRequestService;
        }

        //==================================================
        // GET ALL (Admin)
        //==================================================

        [HttpGet]
        public async Task<ActionResult<List<SampleRequestDto>>> GetAll()
        {
            return HandleResult(await _sampleRequestService.GetAllAsync());
        }

        //==================================================
        // GET MY REQUESTS
        //==================================================

        [HttpGet("/my-requests")]
        public async Task<ActionResult<List<SampleRequestDto>>> GetMyRequests()
        {
            return HandleResult(await _sampleRequestService.GetMyRequests());
        }

        //==================================================
        // GET BY REQUEST NUMBER
        //==================================================

        [HttpGet("{requestNumber}")]
        public async Task<ActionResult<SampleRequestDto>> GetByRequestNumber(string requestNumber)
        {
            return HandleResult(await _sampleRequestService.GetRequestByNumber(requestNumber));
        }

        //==================================================
        // CREATE
        //==================================================

        [HttpPost]
        public async Task<ActionResult<SampleRequestDto>> Create([FromBody] CreateSampleRequest request)
        {
            var result = await _sampleRequestService.CreateAsync(request);

            if (result.IsFailure)
                return HandleResult(result);

            return CreatedAtAction(nameof(GetByRequestNumber),new { requestNumber = result.Value!.Id }, result.Value);
        }

        //==================================================
        // UPDATE
        //==================================================

        [HttpPut("{requestNumber}")]
        public async Task<ActionResult<SampleRequestDto>> Update(string requestNumber,[FromBody] UpdateSampleRequest request)
        {
            return HandleResult(await _sampleRequestService.UpdateAsync(requestNumber, request));
        }

        //==================================================
        // DELETE
        //==================================================

        [HttpDelete("{requestNumber}")]
        public async Task<IActionResult> Delete(string requestNumber)
        {
            return HandleResult(await _sampleRequestService.DeleteAsync(requestNumber));
        }
    }
}