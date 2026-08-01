using Microsoft.AspNetCore.Mvc;
using LIMS_API.Controllers.Admin.DTOs;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/measurement-units")]
    public class MeasurementUnitsController : ControllerBase
    {
        private static readonly List<MeasurementUnitDto> Units = new()
        {
            new()
            {
                Id = 1,
                Name = "Milligram",
                Symbol = "mg",
                Description = "Milligram unit"
            }
        };

        [HttpGet]
        public ActionResult<IEnumerable<MeasurementUnitDto>> GetAll()
        {
            return Ok(Units);
        }

        [HttpGet("{id}")]
        public ActionResult<MeasurementUnitDto> GetById(int id)
        {
            var unit = Units.FirstOrDefault(x => x.Id == id);

            if (unit == null)
                return NotFound();

            return Ok(unit);
        }

        [HttpPost]
        public ActionResult<MeasurementUnitDto> Create(CreateMeasurementUnitRequest request)
        {
            var dto = new MeasurementUnitDto
            {
                Id = Units.Any() ? Units.Max(x => x.Id) + 1 : 1,
                Name = request.Name,
                Symbol = request.Symbol,
                Description = request.Description
            };

            Units.Add(dto);

            return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
        }

        [HttpPut("{id}")]
        public ActionResult<MeasurementUnitDto> Update(int id, UpdateMeasurementUnitRequest request)
        {
            var unit = Units.FirstOrDefault(x => x.Id == id);

            if (unit == null)
                return NotFound();

            unit.Name = request.Name;
            unit.Symbol = request.Symbol;
            unit.Description = request.Description;

            return Ok(unit);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var unit = Units.FirstOrDefault(x => x.Id == id);

            if (unit == null)
                return NotFound();

            Units.Remove(unit);

            return NoContent();
        }
    }
}