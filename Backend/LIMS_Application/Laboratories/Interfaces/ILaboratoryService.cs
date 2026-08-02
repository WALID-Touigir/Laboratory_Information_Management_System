using LIMS_Application.Laboratory.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Laboratory.Interfaces
{
    public interface ILaboratoryService
    {
        Task<Result<IEnumerable<LaboratoryDto>>> GetAllAsync();

        Task<Result<LaboratoryDto>> GetByIdAsync(int id);

        Task<Result<LaboratoryDto>> CreateAsync(CreateLaboratoryRequest request);

        Task<Result<LaboratoryDto>> UpdateAsync(UpdateLaboratoryRequest request);

        Task<Result> DeleteAsync(int id);
    }
}