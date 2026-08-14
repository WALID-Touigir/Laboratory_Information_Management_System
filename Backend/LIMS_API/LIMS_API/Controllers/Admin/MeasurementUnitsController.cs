using LIMS_API.Controllers.Common;
using LIMS_Application.Measurement__Unit.DTOs;
using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/measurement-units")]
    [Authorize]
    public class MeasurementUnitsController : BaseApiController
    {
        private readonly IMeasurementUnitService _measurementUnitService;

        public MeasurementUnitsController(IMeasurementUnitService measurementUnitService)
        {
            _measurementUnitService = measurementUnitService;
        }

        [HttpGet]
        public async Task<ActionResult<List<MeasurementUnitDto>>> GetAll()
        {
            var result = await _measurementUnitService.GetAll();
            return HandleResult(result);

        }

        [HttpGet("{id}")]
        public async Task<ActionResult<MeasurementUnitDto>> GetById(int id)
        {
            var result = await _measurementUnitService.GetById(id);

            return HandleResult(result);

        }

        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<MeasurementUnitDto>> Create(CreateMeasurementUnitRequest request)
        {
            var result = await _measurementUnitService.Create(request);

            return HandleResult(result);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<MeasurementUnitDto>> Update(int id, UpdateMeasurementUnitRequest request)
        {
            var result = await _measurementUnitService.Update(id, request);

            return HandleResult(result);

        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _measurementUnitService.Delete(id);

            return HandleResult(result);

        }
    }
}