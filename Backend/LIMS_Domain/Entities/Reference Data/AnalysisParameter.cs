using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities
{
    public class AnalysisParameter : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public decimal? MinimumValue { get; set; }

        public decimal? MaximumValue { get; set; }

        public int DisplayOrder { get; set; }

        // Foreign Keys

        public int AnalysisTypeId { get; set; }

        public int? MeasurementUnitId { get; set; }

        // Navigation Properties

        public AnalysisType AnalysisType { get; set; } = null!;

        public MeasurementUnit? MeasurementUnit { get; set; }

        public ICollection<AnalysisResult> AnalysisResults { get; set; }
            = new List<AnalysisResult>();
    }
}
