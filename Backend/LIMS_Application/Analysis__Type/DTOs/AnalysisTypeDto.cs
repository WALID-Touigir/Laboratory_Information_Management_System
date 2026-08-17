using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Analysis__Type.DTOs
{

    public class AnalysisTypeDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> PhaseIds { get; set; } = new();
        public List<int> ParametersIDs { get; set; } = new();

        public DateTime CreatedAt { get; set; }

    }
}
