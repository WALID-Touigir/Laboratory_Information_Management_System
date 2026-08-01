using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;

namespace LIMS_Domain.Entities.Operational
{
    public class AnalysisResult : AuditableEntity
    {
        // Foreign Keys

        public int SampleRequestId { get; set; }

        public int AnalysisParameterId { get; set; }


        // Result Information

        public decimal? MeasuredValue { get; set; }

        public bool IsValid { get; set; }

        public DateTime AnalysisDate { get; set; }

        public string? Observation { get; set; }


        // Navigation Properties

        public SampleRequest SampleRequest { get; set; } = null!;

        public AnalysisParameter AnalysisParameter { get; set; } = null!;

    }
}
