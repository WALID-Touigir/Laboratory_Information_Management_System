using LIMS_Application.Analysis__Parameter.DTOs;
using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers
{
    [ApiController]
    [Route("api/admin/analysis-parameters")]
    [Authorize]

    public class AnalysisParametersController : ControllerBase
    {
        private readonly IAnalysisParameterService _service;

        public AnalysisParametersController(IAnalysisParameterService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AnalysisParameterDto>>> GetAll()
        {
            var result = await _service.GetAllAsync();

            if (result.IsFailure)
            {
                return BadRequest(result.Error);
            }

            return Ok(result.Value);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<AnalysisParameterDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }

        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<AnalysisParameterDto>> Create(CreateAnalysisParameterRequest request)
        {
            var result = await _service.CreateAsync(request);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.BusinnessLogic => BadRequest(result.Error),
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<AnalysisParameterDto>> Update(int id, UpdateAnalysisParameterRequest request)
        {
            var result = await _service.UpdateAsync(id, request);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.BusinnessLogic => BadRequest(result.Error),
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.BusinnessLogic => BadRequest(result.Error),
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return NoContent();
        }
    }
}