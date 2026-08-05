using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Users.DTOs
{
    public class CreateUserDto
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string Password { get; set; } = "";
        public int? LaboratoryId { get; set; }
        public enUserRole Role { get; set; }
        public string Title { get; set; } = "";
        public string Department { get; set; } = "";
        public bool IsActive { get; set; }
    }
}
