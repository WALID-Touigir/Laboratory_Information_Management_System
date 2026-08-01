using LIMS_API.Controllers.Requester.Requester_DTOs;
using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Laboratory.DTOs
{

    public class LookupDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
    }
    public class ReportsLookupsDto
    {
        public List<LookupDto> Products { get; set; } = new();

        public List<LookupDto> AnalysisTypes { get; set; } = new();

        public List<LookupDto> Laboratories { get; set; } = new();
    }


    public class ReportsDashboardRequestDto
    {
        public DateOnly? FromDate { get; set; }

        public DateOnly? ToDate { get; set; }

        public int? ProductId { get; set; }

        public int? AnalysisTypeId { get; set; }

        public int? LaboratoryId { get; set; }
    }

    public class LaboratoryReportsDashboardDTO
    {
        public List<DailyCompletedAnalysisDto> CompletedAnalyses { get; set; } = new();

        public List<AnalysisTypeStatisticDto> AnalysisTypes { get; set; } = new();

        public List<ProductDistributionDto> ProductDistribution { get; set; } = new();
    }


    public class DailyCompletedAnalysisDto
    {
        public DateOnly Date { get; set; }

        public int CompletedCount { get; set; }
    }
    public class AnalysisTypeStatisticDto
    {
        public int AnalysisTypeId { get; set; }

        public string AnalysisTypeName { get; set; } = string.Empty;

        public int RequestCount { get; set; }
    }


    public class ProductDistributionDto
    {
        public int ProductId { get; set; }

        public string ProductName { get; set; } = string.Empty;

        public int SampleCount { get; set; }

        public decimal Percentage { get; set; }
    }


    public class ReportArchiveRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }

        public int? AnalysisTypeId { get; set; }

        public int? LaboratoryId { get; set; }

        public RequestStatus? Status { get; set; }

        public DateOnly? FromDate { get; set; }

        public DateOnly? ToDate { get; set; }
    }


    public class ReportArchiveResponseDto
    {
        public List<ReportArchiveItemDto> Reports { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }



    public class ReportArchiveItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public DateTime CompletedDate { get; set; }

        public TimeSpan ProcessingTime { get; set; }

        public RequestStatus Status { get; set; }
    }


    public class LaboratoryReportDetailsDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public string AnalystName { get; set; } = string.Empty;

        public RequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public DateTime ReceptionDate { get; set; }

        public DateTime CompletedDate { get; set; }

        public TimeSpan ProcessingTime { get; set; }

        public string? LaboratoryObservation { get; set; }

        public List<LaboratoryReportParameterDto> Parameters { get; set; } = new();
    }


    public class LaboratoryReportParameterDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public decimal? ResultValue { get; set; }

        public bool IsApproved { get; set; }
    }

    public class ExportReportsRequestDto
    {
        public DateOnly? FromDate { get; set; }

        public DateOnly? ToDate { get; set; }

        public int? LaboratoryId { get; set; }
    }



}
