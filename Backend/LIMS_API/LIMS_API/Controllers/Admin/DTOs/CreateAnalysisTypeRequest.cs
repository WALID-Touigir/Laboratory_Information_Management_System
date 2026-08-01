namespace LIMS_API.Controllers.Admin.DTOs
{
    public class CreateAnalysisTypeRequest
    {
        public string Name { get; set; } = string.Empty;

        public string? Methodology { get; set; }

        public string? Description { get; set; }

        public string? Unit { get; set; }

        public string? Target { get; set; }

        public List<int> PhaseIds { get; set; } = new();
    }

    public class UpdateAnalysisTypeRequest
    {
        public string Name { get; set; } = string.Empty;

        public string? Methodology { get; set; }

        public string? Description { get; set; }

        public string? Unit { get; set; }

        public string? Target { get; set; }

        public List<int> PhaseIds { get; set; } = new();
    }

    public class AnalysisTypeDTO
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
    }
    public class AnalysisTypeDto
    {
         public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Methodology { get; set; } = "Visual Inspection";

        public string? Description { get; set; }

        public string Unit { get; set; } = "%";

        public string Target { get; set; } = "Complies";

        public List<int> PhaseIds { get; set; } = new();

        public DateTime CreatedAt { get; set; }
    }
}
