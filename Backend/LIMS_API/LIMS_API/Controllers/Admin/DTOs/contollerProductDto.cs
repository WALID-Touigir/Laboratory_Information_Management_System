using System.ComponentModel.DataAnnotations;

namespace LIMS_API.Controllers.Admin.DTOs
{
    public class ProductDTO // for product list name and ID only 
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;
    }
        public class contollerProductDto
        {
            public int Id { get; set; }

            public string Name { get; set; } = string.Empty;

            public string Code { get; set; } = string.Empty;

            public string Category { get; set; } = string.Empty;

            public string? Description { get; set; }

            public string CreatedAt { get; set; } = string.Empty;
    }

    public class CreateProductRequest
    {
        [Required]
        public string Name { get; set; } = null!;

        [Required]
        public string Code { get; set; } = null!;

        [Required]
        public string Category { get; set; } = null!;

        public string? Description { get; set; }

        public string? CreatedAt { get; set; }
    }


public class UpdateProductRequest
    {
        [Required]
        public string Name { get; set; } = null!;

        public string? Description { get; set; }
    }
}
