using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs;
using LIMS_Application.Reports.DTOs.laboratory;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Reports.Interfaces
{
    public interface ILaboratoryReportRepository
    {
        Task<ReportsLookupsDto> GetLookupsAsync();
        Task<VerificationDto> VerifyReport(string token);
        Task<LaboratoryReportsDashboardDTO> GetDashboardAsync(DateOnly? fromDate,DateOnly? toDate,int? productId,int? analysisTypeId,int? laboratoryId);

        Task<ReportArchiveResponseDto> GetArchiveAsync(int page,int pageSize,string? search,int? productId,int? analysisTypeId,int? laboratoryId,enRequestStatus? status,DateOnly? fromDate,DateOnly? toDate);


    }
}
