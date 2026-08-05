using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Collection__Point.DTOs
{

    public class CreateCollectionPointRequest
    {
        public string Name { get; set; } = string.Empty;

        public string Code { get; set; } = string.Empty;

        public string? Description { get; set; }

        public bool IsActive { get; set; } = true;
    }

}
