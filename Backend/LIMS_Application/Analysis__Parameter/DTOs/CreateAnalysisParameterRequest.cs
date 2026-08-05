using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Analysis__Parameter.DTOs
{

    public class CreateAnalysisParameterRequest
    {
        public string Name { get; set; }
        public int AnalysisTypeId { get; set; }
        public string Unit { get; set; }
        public decimal MinVal { get; set; }
        public decimal MaxVal { get; set; }
        public int DisplayOrder { get; set; }
    }
}
