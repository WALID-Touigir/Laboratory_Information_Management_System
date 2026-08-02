using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Laboratory.DTOs
{
    public class UpdateLaboratoryRequest
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}
