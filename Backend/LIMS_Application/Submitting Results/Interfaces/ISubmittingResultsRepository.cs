using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Submitting_Results.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Submitting_Results.Interfaces
{
    public interface ISubmittingResultsRepository
    {
        Task<QueueSearchResponseDto> GetQueueAsync(int page,int pageSize,string? search,int? productId,enRequestPriority? priority);
        Task<WorksheetDto?> GetWorksheetAsync(string requestNumber);
        Task<List<AnalysisResult>> GetExistingResultsOfRequestAsync(string requestNumber);

        Task<Result> SubmitResultsAsync(SampleRequest sampleRequest, List<ParameterResultDto> results,List<AnalysisParameter> parameters);

    }
}
