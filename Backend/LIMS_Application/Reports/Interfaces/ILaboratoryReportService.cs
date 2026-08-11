using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs.laboratory;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Domain.Common;

namespace LIMS_Application.Reports.Interfaces
{
    public interface ILaboratoryReportService
    {
        Task<Result<ReportsLookupsDto>> GetLaboratoryLookupsAsync();

        Task<Result<LaboratoryReportsDashboardDTO>> GetLaboratoryReportDashboardAsync(ReportsDashboardRequestDto request);

        Task<Result<ReportArchiveResponseDto>> GetLaboratoryArchiveAsync(ReportArchiveRequestDto request);

        Task<Result<byte[]>> DownloadPdfAsync(string requestNumber);

        Task<Result<ReportDetailsDto>> GetReportByIdAsync(string requestNumber);


        //Task<Result<byte[]>> ExportAsync(ExportReportsRequestDto request);
    }
}
