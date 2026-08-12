using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.Submitting_Results.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.Submitting_Results.Interfaces
{
    public interface ISubmittingResultsService
    {
        Task<Result<QueueSearchResponseDto>> GetQueueAsync(QueueSearchRequestDto request);

        Task<Result<WorksheetDto>> GetWorksheetAsync(string requestNumber);

        Task<Result<OperationResultDto>> SubmitResultsAsync(string requestNumber,SubmitAnalysisResultsRequestDto request);
    }
}
