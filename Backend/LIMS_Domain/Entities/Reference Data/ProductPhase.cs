using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities
{
    public class ProductPhase : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Foreign Key
        public int ProductId { get; set; }

        // Navigation Property
        public Product Product { get; set; } = null!;

        // Navigation Properties
        public ICollection<PhaseAnalysisType> PhaseAnalysisTypes { get; set; }
            = new List<PhaseAnalysisType>();

        public ICollection<SampleRequest> SampleRequests { get; set; }
            = new List<SampleRequest>();
    }
}
