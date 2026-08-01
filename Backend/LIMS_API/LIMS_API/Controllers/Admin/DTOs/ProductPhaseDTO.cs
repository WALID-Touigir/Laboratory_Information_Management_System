using System.ComponentModel.DataAnnotations;

namespace LIMS_API.Controllers.Admin.DTOs
{
    public class ProductPhaseDto
    {
        public int Id { get; set; }

        public int ProductId { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Code { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> AnalysisTypeIds { get; set; } = new();
    }
    public class CreateProductPhaseRequest
    {
        public int ProductId { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Code { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> AnalysisTypeIds { get; set; } = new();
    }

    public class UpdateProductPhaseRequest
    {
        public int ProductId { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Code { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> AnalysisTypeIds { get; set; } = new();
    }
}
