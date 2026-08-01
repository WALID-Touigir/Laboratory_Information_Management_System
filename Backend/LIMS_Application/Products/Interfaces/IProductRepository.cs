using LIMS_Application.Products.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Products.Interfaces;

public interface IProductRepository
{
    Task<bool> ExistsByCodeAsync(string code);
    Task<bool> ExistsByIdAsync(int Id);

    Task AddAsync(Product product);
    Task UpdateAsync(Product product);
    Task DeleteAsync(Product product);
    Task<Product> GetByIdAsync(int Id);
    Task<List<ListProductDto>> GetProductsCatalogAsync();
    Task<List<Product>> GetProductsAsync();

}