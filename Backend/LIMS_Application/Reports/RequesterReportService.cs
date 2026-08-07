using System;
using System.Collections.Generic;
using System.Data;
using System.Text;
using LIMS_Application.Reports.DTOs.requester;
using LIMS_Application.Reports.Interfaces;
using LIMS_Domain.Common;

namespace LIMS_Application.Reports
{
    public class RequesterReportService : IRequesterReportService
    {

        readonly IRequesterReportRepository _repository;


        public RequesterReportService(IRequesterReportRepository requesterReportRepository)
        {
            _repository = requesterReportRepository;
            
        }

        public async Task<Result<RequesterReportDto>> GetReportsAsync(string? search,int? productId,int? analysisTypeId,DateTime? fromDate,DateTime? toDate,int page,int pageSize)
        {



            return;
        }

        public async Task<Result<ReportDetailsDto>> GetReportByIdAsync(string requestNumber)
        {


            return;
        }

        public async Task<Result<byte[]>> DownloadPdfAsync(string requestNumber)
        {

            return;
        }

    }
}
