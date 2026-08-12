using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Completed__Analysis.DTOs
{

    public class CompletedAnalysisLookupDto
    {
        public List<LookupItemDto> Products { get; set; } = new();

        public List<LookupItemDto> AnalysisTypes { get; set; } = new();

        public List<LookupItemDto> Laboratories { get; set; } = new();
    }

    public class LookupItemDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
    }

}
