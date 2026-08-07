using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs.laboratory
{

    public class LaboratoryReportParameterDto
    {
        public int ParameterId { get; set; }

        public string ParameterName { get; set; } = string.Empty;

        public string Unit { get; set; } = string.Empty;

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public decimal? ResultValue { get; set; }

        public bool IsApproved { get; set; }
    }
}
