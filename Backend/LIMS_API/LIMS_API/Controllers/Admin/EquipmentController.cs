using Microsoft.AspNetCore.Mvc;
using LIMS_API.Controllers.Admin.DTOs;
using LIMS_Application.Equipments.DTOs;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/equipment")]
    public class EquipmentController : ControllerBase
    {
        private static readonly List<EquipmentDto> Equipment = new()
{
    new()
    {
        Id = 1,
        Name = "pH Meter",
        Model = "HI2211",
        IsActive = true
    },
    new()
    {
        Id = 2,
        Name = "Analytical Balance",
        Model = "ME204",
        IsActive = true
    }
};

        [HttpGet]
        public ActionResult<IEnumerable<EquipmentDto>> GetAll()
        {
            return Ok(Equipment);
        }

        [HttpGet("{id}")]
        public ActionResult<EquipmentDto> GetById(int id)
        {
            var item = Equipment.FirstOrDefault(x => x.Id == id);

            if (item == null)
                return NotFound();

            return Ok(item);
        }
        [HttpPost]
        public ActionResult<EquipmentDto> Create(CreateEquipmentRequest request)
        {
            var dto = new EquipmentDto
            {
                Id = Equipment.Any() ? Equipment.Max(x => x.Id) + 1 : 1,
                Name = request.Name,
                Model = request.Model,
                IsActive = request.IsActive
            };

            Equipment.Add(dto);

            return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto);
        }

        [HttpPut("{id}")]
        public ActionResult<EquipmentDto> Update(int id, UpdateEquipmentRequest request)
        {
            var equipment = Equipment.FirstOrDefault(x => x.Id == id);

            if (equipment == null)
                return NotFound();

            equipment.Name = request.Name;
            equipment.Model = request.Model;
            equipment.IsActive = request.IsActive;

            return Ok(equipment);
        }


        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var item = Equipment.FirstOrDefault(x => x.Id == id);

            if (item == null)
                return NotFound();

            Equipment.Remove(item);

            return NoContent();
        }
    }
}