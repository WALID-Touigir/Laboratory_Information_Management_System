
namespace LIMS_Application.Laboratory.Interfaces
{
    public interface ILaboratoryRepository
    {
        Task<List<LIMS_Domain.Entities.Laboratory>> GetAllAsync();

        Task<LIMS_Domain.Entities.Laboratory?> GetByIdAsync(int id);

        Task<bool> ExistsByNameExceptIdAsync(string name, int id);

        Task<bool> ExistsByIdAsync(int id);

        Task<bool> ExistsByNameAsync(string name);

        Task AddAsync(LIMS_Domain.Entities.Laboratory laboratory);

        void Update(LIMS_Domain.Entities.Laboratory laboratory);

        void Delete(LIMS_Domain.Entities.Laboratory laboratory);
    }
}