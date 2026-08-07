using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Text;

namespace LIMS_Application.Products.DTOs
{
    public class UpdateProductDto
    {

        [Required]
        public string Name { get; set; } = null!;

        public string? Description { get; set; }
        
    }
}
