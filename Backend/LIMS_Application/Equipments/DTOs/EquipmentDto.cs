using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Equipments.DTOs
{
    public class EquipmentDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Model { get; set; }

        public bool IsActive { get; set; }
    }

}
