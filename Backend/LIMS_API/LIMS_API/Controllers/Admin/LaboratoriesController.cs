using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/laboratories")]
    public class LaboratoriesController : ControllerBase
    {
        private static int _nextId = 1;

        [HttpGet]
        public ActionResult<IEnumerable<LaboratoryDto>> GetAll()
            => Ok(MockDatabase.Laboratories);

        [HttpGet("{id}")]
        public ActionResult<LaboratoryDto> GetById(int id)
        {
            var lab = MockDatabase.Laboratories.FirstOrDefault(x => x.Id == id);
            return lab == null ? NotFound() : Ok(lab);
        }

        [HttpPost]
        public ActionResult<LaboratoryDto> Create(CreateLaboratoryRequest request)
        {
            var lab = new LaboratoryDto
            {
                Id = _nextId++,
                Name = request.Name,
                Code = request.Code,
                Description = request.Description,
                IsActive = request.IsActive
            };

            MockDatabase.Laboratories.Add(lab);

            return CreatedAtAction(nameof(GetById), new { id = lab.Id }, lab);
        }

        [HttpPut("{id}")]
        public ActionResult<LaboratoryDto> Update(int id, UpdateLaboratoryRequest request)
        {
            var lab = MockDatabase.Laboratories.FirstOrDefault(x => x.Id == id);

            if (lab == null)
                return NotFound();

            lab.Name = request.Name;
            lab.Code = request.Code;
            lab.Description = request.Description;
            lab.IsActive = request.IsActive;

            return Ok(lab);
        }

        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var lab = MockDatabase.Laboratories.FirstOrDefault(x => x.Id == id);

            if (lab == null)
                return NotFound();

            MockDatabase.Laboratories.Remove(lab);

            return NoContent();
        }
    }
}