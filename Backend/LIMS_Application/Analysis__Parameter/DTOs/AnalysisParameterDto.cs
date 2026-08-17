using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Analysis__Parameter.DTOs
{

    public class AnalysisParameterDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public int? AnalysisTypeId { get; set; }

        public string UnitSymbole { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public int DisplayOrder { get; set; }
    }


}
