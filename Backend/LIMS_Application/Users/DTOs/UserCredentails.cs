using System;
using System.Collections.Generic;
using System.Text;

namespace LIMS_Application.Users.DTOs
{

    public class UserCredentails
    {
        public string Id { get; set; } = null!;
        public string FullName { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string Password { get; set; } = null!;
        public bool IsActive { get; set; }

    }
}
