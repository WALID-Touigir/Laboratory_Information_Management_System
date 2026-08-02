using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Users.DTOs
{

    public class UpdateProfileRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public string Department { get; set; } = "";
    }
}
