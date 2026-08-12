using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Completed__Analysis.Interfaces
{
    public interface ICompletedAnalysisRepository
    {

        Task<CompletedAnalysisLookupDto> GetCompletedAnalysisLookupsAsync();
        Task<CompletedAnalysesResponseDto> GetCompletedAnalysisAsync(
        int page,
        int pageSize,
        string? search,
        int? productId,
        int? analysisTypeId,
        int laboratoryId,
        enRequestStatus? status,
        DateTime? fromDate,
        DateTime? toDate,
        CompletedAnalysisSortField sortField,
        CompletedAnalysisSortDirection sortDirection);

        Task<CompletedAnalysisReportDetailsDto?> GetDetailsAsync(string requestNumber, int laboratoryId);


        Task<bool> IsRequestExistAndBelongToLaboratoryAsync(string requestNumber, int laboratoryId);


    }
}
