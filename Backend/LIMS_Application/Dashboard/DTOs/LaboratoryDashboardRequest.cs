using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Dashboard.DTOs
{
    public class LaboratoryDashboardRequest
    {
        public string? Search { get; set; }

        public int? ProductId { get; set; }

        public int Page { get; set; } = 1;

        public int PageSize { get; set; } = 10;
    }
}
