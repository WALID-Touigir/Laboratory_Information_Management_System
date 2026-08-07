
using LIMS_Application.Common.DTOs;
using LIMS_Application.Sample__Requests.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Laboratory.DTOs
{
    public class ReceiveSamplesResponseDto
    {
        public List<ReceiveSampleTableItemDto> Samples { get; set; } = new();

        public PaginationDto Pagination { get; set; } = new();
    }
    public class ReceiveSampleActionRequestDto
    {
        // Receive or Reject
        public enRequestStatus Status { get; set; }
        public string? Observation { get; set; }
    }
    public class SampleActionDTO : SampleRequestDto
    {
        public SampleActionDTO()
        {
        }

        public SampleActionDTO(SampleRequestDto sample)
        {
            Id = sample.Id;

            ProductId = sample.ProductId;
            ProductName = sample.ProductName;

            ProductPhaseId = sample.ProductPhaseId;
            ProductPhaseName = sample.ProductPhaseName;

            AnalysisTypeId = sample.AnalysisTypeId;
            AnalysisTypeName = sample.AnalysisTypeName;

            CollectionPointId = sample.CollectionPointId;
            CollectionPointName = sample.CollectionPointName;

            Priority = sample.Priority;
            Status = sample.Status;
            RequestDate = sample.RequestDate;
            Notes = sample.Notes;
            RequesterId = sample.RequesterId;
        }

        public int LaboratoryId { get; set; }

        public DateTime? ReceptionDate { get; set; }

        public string? ReceptionObservation { get; set; }

        public string? RejectionReason { get; set; }

        public DateTime? UpdatedAt { get; set; }

        public string? UpdatedBy { get; set; }
    }
    public class OperationResultDto
    {
        public bool Success { get; set; }

        public string Message { get; set; } = string.Empty;
    }
    public class ReceiveSampleTableItemDto
    {
        public string RequestId { get; set; } = string.Empty;

        public string ProductName { get; set; } = string.Empty;

        public string ProductPhaseName { get; set; } = string.Empty;

        public string AnalysisTypeName { get; set; } = string.Empty;

        public enRequestPriority Priority { get; set; }

        public DateTime RequestDate { get; set; }

        public enRequestStatus Status { get; set; }
    }

    public class ReceiveSamplesRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }
    }


}
