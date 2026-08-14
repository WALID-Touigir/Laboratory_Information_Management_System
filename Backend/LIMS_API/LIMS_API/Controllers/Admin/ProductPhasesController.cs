using LIMS_API.Controllers.Common;
using LIMS_Application.Product__Phase.DTOs;
using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/phases")]
    [Authorize]
    public class ProductPhasesController : BaseApiController
    {
        private readonly IProductPhaseService _productPhaseService;

        public ProductPhasesController(IProductPhaseService productPhaseService)
        {
            _productPhaseService = productPhaseService;
        }

        // GET: api/admin/phases
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductPhaseDto>>> GetAll()
        {
            var result = await _productPhaseService.GetAllAsync();

            return Ok(result.Value);
        }

        // GET: api/admin/phases/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<ProductPhaseDto>> GetById(int id)
        {
            var result = await _productPhaseService.GetByIdAsync(id);

            return HandleResult(result);

        }

        // POST: api/admin/phases
        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<ProductPhaseDto>> Create(CreateProductPhaseRequest request)
        {
            var result = await _productPhaseService.CreateAsync(request);

            if (result.IsFailure)
            {
                return HandleResult(result);

            }

            return CreatedAtAction(
                nameof(GetById),
                new { id = result.Value!.Id },
                result.Value);
        }

        // PUT: api/admin/phases/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<ProductPhaseDto>> Update(
            int id,
            UpdateProductPhaseRequest request)
        {
            var result = await _productPhaseService.UpdateAsync(id, request);

            return HandleResult(result);

        }

        // DELETE: api/admin/phases/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(int id)
        {
            var result = await _productPhaseService.DeleteAsync(id);

            return HandleResult(result);

        }

        // GET: api/products/{productId}/phases
        [HttpGet("/api/products/{productId}/phases")]
        public async Task<ActionResult<List<ProductPhaseDto>>> GetByProduct(int productId)
        {
            var result = await _productPhaseService.GetByProductAsync(productId);

            return HandleResult(result);

        }
    }
}