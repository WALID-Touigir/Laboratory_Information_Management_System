using LIMS_API.Controllers.Common;
using LIMS_Application.Laboratory.DTOs;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/laboratories")]
    [Authorize]
    public class LaboratoriesController : BaseApiController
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

            return HandleResult(result);

        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<LaboratoryDto>> GetById(int id)
        {
            var result = await _laboratoryService.GetByIdAsync(id);

            return HandleResult(result);
        }

        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<LaboratoryDto>> Create(CreateLaboratoryRequest request)
        {
            var result = await _laboratoryService.CreateAsync(request);

            if (result.IsFailure)
                return HandleResult(result);


            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }

        [HttpPut("{id:int}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<LaboratoryDto>> Update(int id, UpdateLaboratoryRequest request)
        {
            if (id != request.Id)
                return BadRequest("The provided ID does not match the route ID.");

            var result = await _laboratoryService.UpdateAsync(request);

            return HandleResult(result);

        }

        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(int id)
        {
            var result = await _laboratoryService.DeleteAsync(id);

            return HandleResult(result);

        }
    }
}