using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Entities;

namespace LIMS_Application.Analysis__Parameter.Interfaces
{
    public interface IAnalysisParameterRepository
    {
        Task<List<AnalysisParameter>> GetAllAsync();

        Task<AnalysisParameter?> GetByIdAsync(int id);
        Task<List<AnalysisParameter>> GetParametersByIdsAsync(List<int> parameterIds);

        Task<bool> ExistsAsync(int analysisTypeId, string name);

        Task AddAsync(AnalysisParameter analysisParameter);

        void Update(AnalysisParameter analysisParameter);

        void Delete(AnalysisParameter analysisParameter);

        Task<List<AnalysisParameter>> GetParametersByAnalysisTypeIdAsync(int analysisTypeId);
    }
}
