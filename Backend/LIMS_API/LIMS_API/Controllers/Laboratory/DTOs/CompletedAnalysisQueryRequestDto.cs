using LIMS_Application.Common.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.DTOs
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


    public class CompletedAnalysesResponseDto
    {
        public List<CompletedAnalysisItemDto> Samples { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }

    public class CompletedAnalysisItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public DateTime RequestDate { get; set; }

        public DateTime CompletedDate { get; set; }

        public string ProcessingTime { get; set; } = null!;

        public enRequestStatus Status { get; set; }
    }

    public class CompletedAnalysisDetailsDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public string LaboratoryName { get; set; } = string.Empty;

        public string AnalystName { get; set; } = string.Empty;

        public enRequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public DateTime ReceptionDate { get; set; }

        public DateTime CompletedDate { get; set; }

        public double ProcessingTime { get; set; }

        public string? LaboratoryObservation { get; set; }

        public List<CompletedParameterDto> Parameters { get; set; } = new();
    }
    public class CompletedParameterDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public decimal? ResultValue { get; set; }

        public bool IsApproved { get; set; }
    }

    public class CompletedAnalysisLookupDto
    {
        public List<LookupItemDto> Products { get; set; } = new();

        public List<LookupItemDto> AnalysisTypes { get; set; } = new();

        public List<LookupItemDto> Laboratories { get; set; } = new();
    }

    public class LookupItemDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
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
