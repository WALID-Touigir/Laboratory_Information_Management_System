using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Domain.Common;

namespace LIMS_Application.ReceiveSamples.Interfaces
{
    public interface IReceiveSampleService
    {
        Task<Result<ReceiveSamplesResponseDto>> GetReceiveSamplesAsync(ReceiveSamplesRequestDto request);

        Task<Result<OperationResultDto>> ProcessSampleAsync(string requestNumber, ReceiveSampleActionRequestDto request);
    }
}
