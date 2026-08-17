using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.AnalysisTypes.Interfaces
{
    public interface IAnalysisTypeService
    {
        Task<Result<List<AnalysisTypeCatalogDto>>> GetAllAnalysisCatalogAsync();

        Task<Result<List<AnalysisTypeDto>>> GetAllWithParametersAsync();

        Task<Result<AnalysisTypeDto>> GetByIdWithParametersAsync(int id);

        Task<Result<AnalysisTypeDto>> CreateAsync(CreateAnalysisTypeRequest request);

        Task<Result<AnalysisTypeDto>> UpdateAsync(int id, UpdateAnalysisTypeRequest request);

        Task<Result> DeleteAsync(int id);

        Task<Result<List<AnalysisTypeDto>>> GetByPhaseAsync(int phaseId);
    }
}