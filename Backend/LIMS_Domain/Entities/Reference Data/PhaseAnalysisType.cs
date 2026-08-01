using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;

namespace LIMS_Domain.Entities
{
    public class PhaseAnalysisType : BaseEntity
    {
        public int ProductPhaseId { get; set; }

        public int AnalysisTypeId { get; set; }

        public ProductPhase ProductPhase { get; set; } = null!;


        public AnalysisType AnalysisType { get; set; } = null!;
    }
}
