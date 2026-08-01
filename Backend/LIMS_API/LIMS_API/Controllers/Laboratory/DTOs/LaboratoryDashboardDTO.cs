using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Laboratory.DTOs
{
    public class LaboratoryDashboardResponse
    {
        public LaboratorySummaryDto Summary { get; set; } = new();

        public List<LaboratoryWorkQueueItemDto> WorkQueue { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();

        // Static until hardware integration (V2)
        public LaboratoryEnvironmentDto Environment { get; set; } = new();
    }


    public class LaboratorySummaryDto
    {
        public int PendingReception { get; set; }

        public int InProgress { get; set; }

        public int CompletedToday { get; set; }

        public int HighPriority { get; set; }
    }


    public class LaboratoryWorkQueueItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhase { get; set; } = string.Empty;

        public string AnalysisType { get; set; } = string.Empty;

        public RequestPriority Priority { get; set; }

        public RequestStatus Status { get; set; }
    }



    public class LaboratoryEnvironmentDto
    {
        public decimal Temperature { get; set; }

        public decimal TemperatureMin { get; set; }

        public decimal TemperatureMax { get; set; }

        public decimal Humidity { get; set; }

        public decimal HumidityMin { get; set; }

        public decimal HumidityMax { get; set; }
    }
}
