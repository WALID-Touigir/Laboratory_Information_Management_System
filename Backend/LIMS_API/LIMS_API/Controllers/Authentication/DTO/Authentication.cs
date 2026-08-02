using LIMS_Application.Users.DTOs;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_API.Controllers.Authentication.DTO
{

    public class UpdateUserRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public enRoles.enRole Role { get; set; }
        public string Title { get; set; } = "";
        public string Department { get; set; } = "";
        public bool IsActive { get; set; }
    }

    public class CreateUserRequest
    {
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public enUserRole Role { get; set; }
        public string Title { get; set; } = "";
        public string Department { get; set; } = "";
        public bool IsActive { get; set; }

        //labID
        //Password
        //
    }

}
