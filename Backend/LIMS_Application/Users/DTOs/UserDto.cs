using System;
using System.Collections.Generic;
using System.Text;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Users.DTOs
{

    public class UserDto
    {
        public string PublicId { get; set; } = null!;
        public int? LaboratoryId { get; set; }
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public enUserRole Role { get; set; }
        public string Title { get; set; } = null!;
        public string? Department { get; set; }
        public bool IsActive { get; set; }
    }
    public class UpdateUserDto
    {
        public int LaboratoryId { get; set; }
        public string PublicId { get; set; } = null!;
        public string Password { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public enUserRole Role { get; set; }
        public string Title { get; set; } = null!;
        public string? Department { get; set; }
        public bool IsActive { get; set; }
    }

}
