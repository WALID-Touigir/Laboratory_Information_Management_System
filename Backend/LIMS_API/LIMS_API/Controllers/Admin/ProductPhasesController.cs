using LIMS_Application.Product__Phase.DTOs;
using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Domain.Common;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/phases")]
    public class ProductPhasesController : ControllerBase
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

        // POST: api/admin/phases
        [HttpPost]
        public async Task<ActionResult<ProductPhaseDto>> Create(CreateProductPhaseRequest request)
        {
            var result = await _productPhaseService.CreateAsync(request);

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

        // PUT: api/admin/phases/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<ProductPhaseDto>> Update(
            int id,
            UpdateProductPhaseRequest request)
        {
            var result = await _productPhaseService.UpdateAsync(id, request);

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

        // DELETE: api/admin/phases/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _productPhaseService.DeleteAsync(id);

            if (result.IsFailure)
            {
                return result.Reason switch
                {
                    Result.FailedReasonEnum.NotFound => NotFound(result.Error),
                    Result.FailedReasonEnum.Forbidden => StatusCode(StatusCodes.Status403Forbidden, result.Error),
                    _ => BadRequest(result.Error)
                };
            }

            return NoContent();
        }

        // GET: api/products/{productId}/phases
        [HttpGet("/api/products/{productId}/phases")]
        public async Task<ActionResult<IEnumerable<ProductPhaseDto>>> GetByProduct(int productId)
        {
            var result = await _productPhaseService.GetByProductAsync(productId);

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
    }
}