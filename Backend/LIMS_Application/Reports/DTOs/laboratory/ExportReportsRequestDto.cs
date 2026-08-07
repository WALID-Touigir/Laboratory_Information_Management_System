using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Reports.DTOs.laboratory
{

    public class ExportReportsRequestDto
    {
        public DateOnly? FromDate { get; set; }

        public DateOnly? ToDate { get; set; }

        public int? LaboratoryId { get; set; }
    }
}
