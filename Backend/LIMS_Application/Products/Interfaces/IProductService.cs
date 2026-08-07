using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Products.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Products.Interfaces
{
    public interface IProductService
    {
        Task<Result<Product>> GetByIdAsync(int Id);
        Task<Result<Product>> CreateAsync(CreateProductDto dto);
        Task<List<ListProductDto>> GetProductsCatalogAsync();
        Task<List<ProductDto>> GetProductsAsync();
        Task<Result<Product>> UpdateAsync(int Id, UpdateProductDto dto);
        Task<Result> DeleteAsync(int Id);
    }
}
