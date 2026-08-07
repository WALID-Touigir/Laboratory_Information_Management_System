using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Sample__Requests.DTOs
{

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

        public enRequestPriority Priority { get; set; }

        public string? Notes { get; set; }
    }

}
