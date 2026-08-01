using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Requester.Requester_DTOs
{
    public class RequestReportsDashboardDto
    {
        public ReportSummaryDto Summary { get; set; } = new();

        public List<ReportChartPointDto> Charts { get; set; } = new();

        public List<ReportTableItemDto> Reports { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }

    public class ReportSummaryDto
    {
        public int TotalReports { get; set; }

        public int CompletedReports { get; set; }

        public int PendingReports { get; set; }

        public int RejectedReports { get; set; }

        public double AverageTurnaroundHours { get; set; }

        public DateTime LastUpdated { get; set; }
    }

    public class ReportChartPointDto
    {
        public string Label { get; set; } = string.Empty;

        public int TotalReports { get; set; }

        public int CompletedReports { get; set; }

        public int RejectedReports { get; set; }
    }

    public class ReportBaseDto
    {
        public string Id { get; set; } = string.Empty;

        public string ReportNumber { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public RequestPriority Priority { get; set; }

        public RequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public DateTime CompletionDate { get; set; }
    }

    public class ReportTableItemDto : ReportBaseDto
    {
    }


    public class ReportDetailsDto : ReportBaseDto
    {
        public string ProductPhaseName { get; set; } = string.Empty;

        public string RequesterName { get; set; } = string.Empty;

        public string ResultsSummary { get; set; } = string.Empty;

        public List<ReportParameterDto> Parameters { get; set; } = new();
    }
    public class ReportParameterDto
    {
        public string ParameterName { get; set; } = string.Empty;

        public string Result { get; set; } = string.Empty;

        public string ReferenceRange { get; set; } = string.Empty;

        public string Status { get; set; } = string.Empty;
    }

}
