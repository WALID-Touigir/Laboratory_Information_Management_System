using LIMS_Application.Products.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Products.Interfaces;

public interface IProductRepository
{
        Task<bool> ExistsByIdAsync(int Id);

        Task AddAsync(Product product);
        void Update(Product product);
        void Delete(Product product);
        Task<Product> GetByIdAsync(int Id);
        Task<List<ListProductDto>> GetProductsCatalogAsync();
        Task<List<ProductDto>> GetProductsAsync();
    Task<bool> ExistsByCodeAsync(string code);

}