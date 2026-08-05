using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Collection__Point.DTOs
{

    public class CollectionPointDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public bool IsActive { get; set; }
    }

}
