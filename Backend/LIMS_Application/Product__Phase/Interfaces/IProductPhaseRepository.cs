using LIMS_Domain.Entities;

namespace LIMS_Application.Product__Phase.Interfaces
{
    public interface IProductPhaseRepository
    {
        Task<List<ProductPhase>> GetAllAsync();

        Task<ProductPhase?> GetByIdAsync(int id);

        Task<List<ProductPhase>> GetByProductIdAsync(int productId);

        Task<bool> ExistsAsync(int productId, string name);

        Task AddAsync(ProductPhase productPhase);

        void Update(ProductPhase productPhase);

        void Delete(ProductPhase productPhase);
    }
}