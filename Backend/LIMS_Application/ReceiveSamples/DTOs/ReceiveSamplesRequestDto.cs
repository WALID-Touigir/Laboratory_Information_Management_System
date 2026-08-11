using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.ReceiveSamples.DTOs
{

    public class ReceiveSamplesRequestDto
    {
        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;

        public string? Search { get; set; }

        public int? ProductId { get; set; }
    }

}
