using static LIMS_API.Enums.SampleRequestEnums;

namespace LIMS_API.Controllers.Requester_DTOs
{
    /// <summary>
    /// Response DTO returned to the Requester UI.
    /// Used by:
    /// GET /api/sample-requests
    /// GET /api/sample-requests/{id}
    /// POST /api/sample-requests
    /// PUT /api/sample-requests/{id}
    /// </summary>
    public class SampleRequestDto
    {
        public string Id { get; set; } = string.Empty;

        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;

        public int ProductPhaseId { get; set; }
        public string ProductPhaseName { get; set; } = string.Empty;

        public int AnalysisTypeId { get; set; }
        public string AnalysisTypeName { get; set; } = string.Empty;

        public int CollectionPointId { get; set; }
        public string CollectionPointName { get; set; } = string.Empty;

        public RequestPriority Priority { get; set; }

        public RequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public string? Notes { get; set; }

        // Temporary until JWT authentication is implemented.
        public string RequesterId { get; set; } = "requester-1";
    }

    /// <summary>
    /// Request DTO used when creating a new sample request.
    /// POST /api/sample-requests
    /// </summary>
    public class CreateSampleRequest
    {
        public int ProductId { get; set; }

        public int ProductPhaseId { get; set; }

        public int AnalysisTypeId { get; set; }

        public int CollectionPointId { get; set; }

        public RequestPriority Priority { get; set; }

        public string? Notes { get; set; }
    }

    /// <summary>
    /// Request DTO used when updating an existing sample request.
    /// PUT /api/sample-requests/{id}
    /// </summary>
    public class UpdateSampleRequest
    {
        public int ProductId { get; set; }

        public int ProductPhaseId { get; set; }

        public int AnalysisTypeId { get; set; }

        public int CollectionPointId { get; set; }

        public RequestPriority Priority { get; set; }

        public string? Notes { get; set; }
    }
}