using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Measurement__Unit.DTOs
{

    public class MeasurementUnitDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Symbol { get; set; } = string.Empty;

        public string? Description { get; set; }
    }
}
