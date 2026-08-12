using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Submitting_Results.DTOs
{
    public class SubmitAnalysisResultsRequestDto
    {
        public bool CompleteAnalysis { get; set; }

        public List<ParameterResultDto> Results { get; set; } = new();
    }


    public class ParameterResultDto
    {
        public int ParameterId { get; set; }

        public decimal? ResultValue { get; set; }
    }

}
