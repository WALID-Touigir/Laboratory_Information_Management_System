
using LIMS_Application.Product__Phase.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Product__Phase.Interfaces
{
    public interface IProductPhaseService
    {
        Task<Result<List<ProductPhaseDto>>> GetAllAsync();

        Task<Result<ProductPhaseDto>> GetByIdAsync(int id);

        Task<Result<ProductPhaseDto>> CreateAsync(CreateProductPhaseRequest request);

        Task<Result<ProductPhaseDto>> UpdateAsync(int id, UpdateProductPhaseRequest request);

        Task<Result> DeleteAsync(int id);

        Task<Result<List<ProductPhaseDto>>> GetByProductAsync(int productId);
    }
}