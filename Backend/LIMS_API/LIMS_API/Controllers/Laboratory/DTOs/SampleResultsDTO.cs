using LIMS_Application.Common.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.DTOs
{
    public class EnterResultsQueueRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }

        public enRequestPriority? Priority { get; set; }
    }

    public class EnterResultsQueueResponseDto
    {
        public List<EnterResultsQueueItemDto> Samples { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }

    public class EnterResultsQueueItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public DateTime RequestDate { get; set; }
    }


    public class EnterResultsWorksheetDto
    {
        public WorksheetHeaderDto Header { get; set; } = new();

        public List<WorksheetParameterDto> Parameters { get; set; } = new();
    }

    public class WorksheetHeaderDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public string CollectionPointName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public DateTime RequestDate { get; set; }
    }

    public class WorksheetParameterDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public decimal? ResultValue { get; set; }
    }


    public class SubmitAnalysisResultsRequestDto
    {
        public bool CompleteAnalysis { get; set; }

        public List<ParameterResultDto> Results { get; set; } = new();
    }


    public class ParameterResultDto
    {
        public int ParameterId { get; set; }

        public decimal? ResultValue { get; set; }
    }

    public class AnalysisResultDto
    {
        public string RequestId { get; set; } = string.Empty;

        public int ParameterId { get; set; }

        public decimal? ResultValue { get; set; }
    }

}
