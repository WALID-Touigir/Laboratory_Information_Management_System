using LIMS_Application.Analysis__Parameter.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Analysis__Parameter.Interfaces
{
    public interface IAnalysisParameterService
    {
        Task<Result<List<AnalysisParameterDto>>> GetAllAsync();

        Task<Result<AnalysisParameterDto>> GetByIdAsync(int id);

        Task<Result<AnalysisParameterDto>> CreateAsync(CreateAnalysisParameterRequest request);

        Task<Result<AnalysisParameterDto>> UpdateAsync(int id, UpdateAnalysisParameterRequest request);

        Task<Result> DeleteAsync(int id);
    }
   
}
