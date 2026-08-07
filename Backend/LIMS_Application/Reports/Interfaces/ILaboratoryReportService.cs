using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs.laboratory;
using LIMS_Domain.Common;

namespace LIMS_Application.Reports.Interfaces
{
    public interface ILaboratoryReportService
    {
        Task<Result<ReportsLookupsDto>> GetLookupsAsync();

        Task<Result<LaboratoryReportsDashboardDTO>> GetDashboardAsync(ReportsDashboardRequestDto request);

        Task<Result<ReportArchiveResponseDto>> GetArchiveAsync(ReportArchiveRequestDto request);

        Task<Result<LaboratoryReportDetailsDto>> GetDetailsAsync(string requestNumber);

        Task<Result<byte[]>> DownloadCertificateAsync(string requestNumber);

        Task<Result<byte[]>> ExportAsync(ExportReportsRequestDto request);
    }
}
