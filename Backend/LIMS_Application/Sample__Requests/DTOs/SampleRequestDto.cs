using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Sample__Requests.DTOs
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

        public enRequestPriority Priority { get; set; }

        public enRequestStatus Status { get; set; }

        public DateTime RequestDate { get; set; }

        public string? Notes { get; set; }

        // Temporary until JWT authentication is implemented.
        public string RequesterId { get; set; } = string.Empty; // here the User.PublicId not the Id 
    }

}
