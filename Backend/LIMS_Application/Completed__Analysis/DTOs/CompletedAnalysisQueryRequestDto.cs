using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Completed__Analysis.DTOs
{

    public class CompletedAnalysisQueryRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }

        public int? AnalysisTypeId { get; set; }

        public int? LaboratoryId { get; set; }

        public enRequestStatus? Status { get; set; }

        public DateTime? FromDate { get; set; }

        public DateTime? ToDate { get; set; }

        public CompletedAnalysisSortField SortField { get; set; } = CompletedAnalysisSortField.CompletedDate;

        public CompletedAnalysisSortDirection SortDirection { get; set; } = CompletedAnalysisSortDirection.Desc;
    }



    public enum CompletedAnalysisSortField
    {
        RequestId,

        ProductName,

        CompletedDate,

        ProcessingTime,

        Status
    }

    public enum CompletedAnalysisSortDirection
    {
        Asc,

        Desc
    }
}
