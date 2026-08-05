using LIMS_Domain.Entities;

namespace LIMS_Application.Measurement__Unit.Interfaces
{
    public interface IMeasurementUnitRepository
    {
        Task<List<MeasurementUnit>> GetAll();

        Task<MeasurementUnit?> GetByIdAsync(int id);

        Task<bool> ExistsByNameAsync(string name);

        Task<bool> ExistsBySymbolAsync(string symbol);

        Task AddAsync(MeasurementUnit measurementUnit); 

        void Update(MeasurementUnit measurementUnit);

        void Delete(MeasurementUnit measurementUnit);
    }
}