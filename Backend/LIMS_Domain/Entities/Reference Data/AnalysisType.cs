using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities
{
    public class AnalysisType : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Navigation Properties

        public ICollection<AnalysisParameter> AnalysisParameters { get; set; }
            = new List<AnalysisParameter>();

        public ICollection<PhaseAnalysisType> PhaseAnalysisTypes { get; set; }
            = new List<PhaseAnalysisType>();

        public ICollection<SampleRequest> SampleRequests { get; set; }
            = new List<SampleRequest>();
    }

}
