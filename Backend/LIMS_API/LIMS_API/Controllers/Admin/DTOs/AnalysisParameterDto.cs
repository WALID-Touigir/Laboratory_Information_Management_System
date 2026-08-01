namespace LIMS_API.Controllers.Admin.DTOs
{
    public class AnalysisParameterDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public int AnalysisTypeId { get; set; }

        public string Unit { get; set; } = "%";

        public decimal MinimumValue { get; set; }

        public decimal MaximumValue { get; set; }

        public int DisplayOrder { get; set; }
    }


    public class CreateAnalysisParameterRequest
    {
        public string Name { get; set; }
        public int AnalysisTypeId { get; set; }
        public string Unit { get; set; }
        public decimal MinVal { get; set; }
        public decimal MaxVal { get; set; }
        public int DisplayOrder { get; set; }
    }
    public class UpdateAnalysisParameterRequest
    {
        public string Name { get; set; } = string.Empty;

        public int AnalysisTypeId { get; set; }

        public string Unit { get; set; } = "%";

        public decimal MinVal { get; set; }

        public decimal MaxVal { get; set; }

        public int DisplayOrder { get; set; } = 1;
    }


}
