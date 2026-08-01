using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;

namespace LIMS_Domain.Entities
{
    public class MeasurementUnit : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string Symbol { get; set; } = string.Empty;

        // Navigation Property

        public ICollection<AnalysisParameter> AnalysisParameters { get; set; }
            = new List<AnalysisParameter>();
    }
}
