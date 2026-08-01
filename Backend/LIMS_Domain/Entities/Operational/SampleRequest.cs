using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Domain.Entities.Operational
{
    public class SampleRequest : AuditableEntity
    {
        // Identity

        public string RequestNumber { get; set; } = null!;

        // Request Information

        public DateTime RequestDate { get; set; }

        public enRequestPriority Priority { get; set; }

        public enRequestStatus Status { get; set; }

        public string? Notes { get; set; }

        // Reception

        public DateTime? ReceptionDate { get; set; }

        public string? ReceptionObservation { get; set; }

        public string? RejectionReason { get; set; }

        // Foreign Keys

        public int RequesterId { get; set; }

        public int ProductId { get; set; }

        public int ProductPhaseId { get; set; }

        public int AnalysisTypeId { get; set; }

        public int? LaboratoryId { get; set; }

        public int? CollectionPointId { get; set; }

        // Navigation Properties

        public User Requester { get; set; } = null!;

        public Product Product { get; set; } = null!;

        public ProductPhase ProductPhase { get; set; } = null!;

        public AnalysisType AnalysisType { get; set; } = null!;

        public Laboratory? Laboratory { get; set; }

        public CollectionPoint? CollectionPoint { get; set; }

        public ICollection<AnalysisResult> AnalysisResults { get; set; }
            = new List<AnalysisResult>();
    }
}
