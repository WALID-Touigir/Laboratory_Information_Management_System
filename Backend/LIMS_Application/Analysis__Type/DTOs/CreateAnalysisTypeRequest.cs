using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Analysis__Type.DTOs
{

    public class CreateAnalysisTypeRequest
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> PhaseIds { get; set; } = new();
        public List<int> ParameterIds { get; set; } = new();
    }
}
