using LIMS_Application.Laboratory.DTOs;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/laboratories")]
    public class LaboratoriesController : ControllerBase
    {
        private readonly ILaboratoryService _laboratoryService;

        public LaboratoriesController(ILaboratoryService laboratoryService)
        {
            _laboratoryService = laboratoryService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<LaboratoryDto>>> GetAll()
        {
            var result = await _laboratoryService.GetAllAsync();

            if (result.IsFailure)
                return BadRequest(result.Error);

            return Ok(result.Value);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<LaboratoryDto>> GetById(int id)
        {
            var result = await _laboratoryService.GetByIdAsync(id);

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
        public async Task<ActionResult<LaboratoryDto>> Create(CreateLaboratoryRequest request)
        {
            var result = await _laboratoryService.CreateAsync(request);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    Result.FailedReasonEnum.BusinnessLogic => Conflict(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }

        [HttpPut("{id:int}")]
        public async Task<ActionResult<LaboratoryDto>> Update(
            int id,
            UpdateLaboratoryRequest request)
        {
            if (id != request.Id)
                return BadRequest("The provided ID does not match the route ID.");

            var result = await _laboratoryService.UpdateAsync(request);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.BusinnessLogic => Conflict(result.Error),
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return Ok(result.Value);
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _laboratoryService.DeleteAsync(id);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.Validation => BadRequest(result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return NoContent();
        }
    }
}