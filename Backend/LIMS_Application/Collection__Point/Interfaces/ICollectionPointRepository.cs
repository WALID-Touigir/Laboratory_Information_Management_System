using LIMS_Application.Collection__Point.DTOs;
using LIMS_Domain.Entities;

namespace LIMS_Application.Collection__Point.Interfaces
{
    public interface ICollectionPointRepository
    {
        Task<List<CollectionPointDto>> GetAll();

        Task<CollectionPoint?> GetByIdAsync(int id);

        Task<bool> ExistsByNameAsync(string name);

        Task AddAsync(CollectionPoint collectionPoint);

        void Update(CollectionPoint collectionPoint);

        void Delete(CollectionPoint collectionPoint);
    }
}