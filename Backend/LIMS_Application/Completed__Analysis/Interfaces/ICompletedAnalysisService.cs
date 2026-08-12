using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Completed__Analysis.Interfaces
{
    public interface ICompletedAnalysisService
    {
        Task<Result<CompletedAnalysisLookupDto>> GetLookupsAsync();


        Task<Result<CompletedAnalysesResponseDto>> GetCompletedAnalysesAsync( CompletedAnalysisQueryRequestDto request);


        Task<Result<CompletedAnalysisReportDetailsDto>> GetDetailsAsync( string requestNumber);
    }
    
}
