using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Domain.Entities;

namespace LIMS_Application.Phase__AnalysisType.Interfaces
{
    public interface IPhaseAnalysisTypeRepository
    {
        Task<List<PhaseAnalysisType>> GetByAnalysisTypeIdAsync(int analysisTypeId);

        Task<List<PhaseAnalysisType>> GetByPhaseIdAsync(int phaseId);
        Task<List<AnalysisTypeDto>> GetAnalysisTypeByPhaseIdAsync(int phaseId);

        Task<bool> ExistsAsync(int analysisTypeId, int productPhaseId);

        Task AddAsync(PhaseAnalysisType phaseAnalysisType);

        void Delete(PhaseAnalysisType phaseAnalysisType);

        void DeleteRange(IEnumerable<PhaseAnalysisType> phaseAnalysisTypes);
    }
}
