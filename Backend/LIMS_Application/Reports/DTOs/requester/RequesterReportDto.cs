using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;

namespace LIMS_Application.Reports.DTOs.requester
{
    public class RequesterReportDto
    {
        public ReportSummaryDto Summary { get; set; } = new();

        public List<ReportChartPointDto> Charts { get; set; } = new();

        public List<ReportTableItemDto> Reports { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }
}
