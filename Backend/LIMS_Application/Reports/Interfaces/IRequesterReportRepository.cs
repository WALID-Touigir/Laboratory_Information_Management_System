using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Reports.DTOs.requester;

namespace LIMS_Application.Reports.Interfaces
{
    public interface IRequesterReportRepository
    {
        Task<ReportDetailsDto?> GetReportByRequestNumberAsync(string requestNumber);
        Task<RequesterReportDto> GetReportsAsync(
            string? search,
            int? productId,
            int? analysisTypeId,
            DateTime? fromDate,
            DateTime? toDate,
            int page,
            int pageSize,
            int requesterId);



    }
}
