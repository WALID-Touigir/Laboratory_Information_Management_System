using LIMS_API.Controllers.Admin.DTOs;
using LIMS_Application.Measurement__Unit.DTOs;
using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/measurement-units")]
    public class MeasurementUnitsController : ControllerBase
    {
        private readonly IMeasurementUnitService _measurementUnitService;

        public MeasurementUnitsController(IMeasurementUnitService measurementUnitService)
        {
            _measurementUnitService = measurementUnitService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<MeasurementUnitDto>>> GetAll()
        {
            var result = await _measurementUnitService.GetAll();

            return Ok(result.Value);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<MeasurementUnitDto>> GetById(int id)
        {
            var result = await _measurementUnitService.GetById(id);

            if (result.IsFailure)
            {
                if (result.Reason == Result.FailedReasonEnum.NotFound)
                    return NotFound();

                return BadRequest(result.Error);
            }

            return Ok(result.Value);
        }

        [HttpPost]
        public async Task<ActionResult<MeasurementUnitDto>> Create(CreateMeasurementUnitRequest request)
        {
            var result = await _measurementUnitService.Create(request);

            if (result.IsSuccess)
                return Ok(result.Value);

            return BadRequest(result.Error);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<MeasurementUnitDto>> Update(int id, UpdateMeasurementUnitRequest request)
        {
            var result = await _measurementUnitService.Update(id, request);

            if (result.IsSuccess)
                return Ok(result.Value);

            if (result.Reason == Result.FailedReasonEnum.NotFound)
                return NotFound();

            return BadRequest(result.Error);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _measurementUnitService.Delete(id);

            if (result.IsFailure)
            {
                return result.Reason switch
                { 
                    Result.FailedReasonEnum.NotFound => NotFound(),
                    Result.FailedReasonEnum.Forbidden => StatusCode(StatusCodes.Status403Forbidden, result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return NoContent();
        }
    }
}