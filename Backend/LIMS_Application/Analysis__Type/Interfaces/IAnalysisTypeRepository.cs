using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Domain.Entities;

namespace LIMS_Application.Analysis__Type.Interfaces
{
    public interface IAnalysisTypeRepository
    {
        Task<List<AnalysisType>> GetAllAsync();

        Task<List<AnalysisTypeDto>> GetAllWithParametersAsync();

        Task<AnalysisType?> GetByIdAsync(int id);
        Task<AnalysisTypeDto?> GetByIdWithParametersAsync(int id);

        Task<List<AnalysisType>> GetByPhaseAsync(int phaseId);

        Task<bool> ExistsByNameAsync(string name);

        Task AddAsync(AnalysisType analysisType);

        void Update(AnalysisType analysisType);

        void Delete(AnalysisType analysisType);
    }
}