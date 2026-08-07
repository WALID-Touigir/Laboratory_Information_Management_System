using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Common.DTOs
{

    public class PaginationDto
    {
        public int Page { get; set; }

        public int PageSize { get; set; }

        public int TotalPages { get; set; }

        public int TotalRecords { get; set; }
    }
}
