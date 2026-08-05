using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Product__Phase.DTOs
{

    public class CreateProductPhaseRequest
    {
        public int ProductId { get; set; }

        public string Name { get; set; } = string.Empty;

        //public string Code { get; set; } = string.Empty;

        public string? Description { get; set; }

        public List<int> AnalysisTypeIds { get; set; } = new();
    }

}
