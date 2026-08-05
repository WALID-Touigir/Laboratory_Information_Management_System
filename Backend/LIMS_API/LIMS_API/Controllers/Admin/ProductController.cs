using LIMS_API.Controllers.Admin.DTOs;
using LIMS_API.Infrastructure;
using LIMS_Application.Products;
using LIMS_Application.Products.DTOs;
using LIMS_Application.Products.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Query.Internal;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/products")]
    public class ProductsController : ControllerBase
    {
        private readonly IProductService _productService;
        public ProductsController(IProductService product)
        {
            _productService = product;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductDto>>> GetAll()
        {
            var productsList = await _productService.GetProductsAsync();

            return Ok(productsList);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ProductDto>> GetById(int id)
        {
            var result = await _productService.GetByIdAsync(id);

            if (result.Reason == Result.FailedReasonEnum.NotFound )
                return NotFound();

            return Ok(result.Value);
        }

        [HttpPost]
        public async Task<ActionResult<ProductDto>> Create(CreateProductRequest request)
        {
            var product = new CreateProductDto
            {
                Name = request.Name,
                Code = request.Code,
                Category = request.Category,
                Description = request.Description
            };

            var result = await _productService.CreateAsync(product);
            if(result.IsSuccess)
            {
                return Ok(result.Value!);
            }
            
            return Unauthorized(result.Error);

        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ProductDto>> Update(int id,UpdateProductRequest request)
        {
            var product = new UpdateProductDto { Id = id, Name= request.Name ,Description = request.Description };

            var result = await _productService.UpdateAsync(product);


            if (result.IsSuccess)
                return Ok(product);
            return NotFound(result.Error);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _productService.DeleteAsync(id);

            if (result.IsFailure)
            {
                if (result.Reason == Result.FailedReasonEnum.NotFound)
                    return NotFound();

                if (result.Reason == Result.FailedReasonEnum.Forbidden)
                    return StatusCode(StatusCodes.Status403Forbidden, result.Error);

            }

            return NoContent();
        }


        // GET api/products
        [HttpGet("/api/products")]
        public async Task<ActionResult<IEnumerable<ListProductDto>>> GetProductsForRequester()
        {
            var products = await _productService.GetProductsCatalogAsync();
            
            return Ok(products);
        }
    }



}