using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Domain.Common;

namespace LIMS_Application.Reports.Interfaces
{
    public interface IRequesterReportService
    {
        Task<Result<RequesterReportDto>> GetReportsAsync(
            string? search,
            int? productId,
            int? analysisTypeId,
            DateTime? fromDate,
            DateTime? toDate,
            int page,
            int pageSize);

        Task<Result<ReportDetailsDto>> GetReportByIdAsync(string requestNumber);
        Task<Result<byte[]>> DownloadPdfAsync(string requestNumber);

        Task<Result<VerificationDto>> VerifyReport(string token);
    }
}
