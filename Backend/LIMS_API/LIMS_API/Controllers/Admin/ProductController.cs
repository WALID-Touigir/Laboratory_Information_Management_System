
using LIMS_API.Controllers.Common;
using LIMS_Application.Products;
using LIMS_Application.Products.DTOs;
using LIMS_Application.Products.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Query.Internal;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/products")]
    [Authorize]
    public class ProductsController : BaseApiController
    {
        private readonly IProductService _productService;
        public ProductsController(IProductService product)
        {
            _productService = product;
        }

        [HttpGet]
        public async Task<ActionResult<List<ProductDto>>> GetAll()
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
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<ProductDto>> Create(CreateProductDto request)
        {
           
            var result = await _productService.CreateAsync(request);
            if(result.IsSuccess)
            {
                return Ok(result.Value!);
            }
            
            return Unauthorized(result.Error);

        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<ProductDto>> Update(int id,UpdateProductDto product)
        {
            var result = await _productService.UpdateAsync(id, product);


            if (result.IsSuccess)
                return Ok(product);
            return NotFound(result.Error);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]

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