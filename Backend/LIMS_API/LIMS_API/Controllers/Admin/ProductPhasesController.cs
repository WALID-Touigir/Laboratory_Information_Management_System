using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Infrastructure;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/phases")]
    public class ProductPhasesController : ControllerBase
    {
      
        private static int _nextId = 1;

        // GET: api/admin/phases
        [HttpGet]
        public ActionResult<IEnumerable<ProductPhaseDto>> GetAll()
        {
            return Ok(MockDatabase.Phases);
        }

        // GET: api/admin/phases/5
        [HttpGet("{id}")]
        public ActionResult<ProductPhaseDto> GetById(int id)
        {
            var phase = MockDatabase.Phases.FirstOrDefault(x => x.Id == id);

            if (phase == null)
                return NotFound();

            return Ok(phase);
        }

        // POST: api/admin/phases
        [HttpPost]
        public ActionResult<ProductPhaseDto> Create(CreateProductPhaseRequest request)
        {
            var phase = new ProductPhaseDto
            {
                Id = _nextId++,
                ProductId = request.ProductId,
                Name = request.Name,
                Code = request.Code,
                Description = request.Description,
                AnalysisTypeIds = request.AnalysisTypeIds.ToList()
            };

            MockDatabase.Phases.Add(phase);

            return CreatedAtAction(
                nameof(GetById),
                new { id = phase.Id },
                phase);
        }

        // PUT: api/admin/phases/5
        [HttpPut("{id}")]
        public ActionResult<ProductPhaseDto> Update(
            int id,
            UpdateProductPhaseRequest request)
        {
            var phase = MockDatabase.Phases.FirstOrDefault(x => x.Id == id);

            if (phase == null)
                return NotFound();

            phase.ProductId = request.ProductId;
            phase.Name = request.Name;
            phase.Code = request.Code;
            phase.Description = request.Description;
            phase.AnalysisTypeIds = request.AnalysisTypeIds.ToList();

            return Ok(phase);
        }

        // DELETE: api/admin/phases/5
        [HttpDelete("{id}")]
        public IActionResult Delete(int id)
        {
            var phase = MockDatabase.Phases.FirstOrDefault(x => x.Id == id);

            if (phase == null)
                return NotFound();

            MockDatabase.Phases.Remove(phase);

            return NoContent();
        }



        // GET api/products/{productId}/phases
        [HttpGet("/api/products/{productId}/phases")]
        public ActionResult<IEnumerable<ProductPhaseDto>> GetByProduct(int productId)
        {
            var phases = MockDatabase.Phases
                .Where(x => x.ProductId == productId)
                .ToList();

            return Ok(phases);
        }



    }
}