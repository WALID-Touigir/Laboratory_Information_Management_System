using LIMS_API.Controllers.Authentication;
using LIMS_API.Controllers.Authentication.DTO;
using Microsoft.AspNetCore.Mvc;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/users")]
    public class UsersController : ControllerBase
    {
        private static readonly List<UserDto> Users =
        [
            new UserDto
            {
                Id = "1",
                FullName = "Administrator",
                Email = "admin@lims.com",
                Role = enRoles.enRole.Administrator,
                Title = "Expert Manager",
                Department = "Quality Assurance",
                IsActive = true
            },
            new UserDto
            {
                Id = "2",
                FullName = "Laboratory Analyst",
                Email = "analyst@lims.com",
                Role = enRoles.enRole.Laboratory,
                Title = "Senior Analyst",
                Department = "Chemistry",
                IsActive = true
            },
            new UserDto
            {
                Id = "3",
                FullName = "Requester User",
                Email = "requester@lims.com",
                Role = enRoles.enRole.Requester,
                Title = "Production Engineer",
                Department = "Production",
                IsActive = true
            }
        ];

        // GET api/admin/users
        [HttpGet]
        public ActionResult<IEnumerable<UserDto>> GetAll()
        {
            return Ok(Users);
        }



        [HttpPost]
        public ActionResult<UserDto> Create(CreateUserRequest request)
        {
            var user = new UserDto
            {
                Id = "requester-1", //Guid.NewGuid().ToString(),
                FullName = request.FullName,
                Email = request.Email,
                Role = request.Role,
                Title = request.Title,
                Department = request.Department,
                IsActive = request.IsActive
            };

            Users.Add(user);

            return CreatedAtAction(nameof(GetAll), new { id = user.Id }, user);
        }



        // PUT api/admin/users/{id}
        [HttpPut("{id}")]
        public ActionResult<UserDto> Update(string id, [FromBody] UpdateUserRequest request)
        {
            var user = Users.FirstOrDefault(x => x.Id == id);

            if (user == null)
                return NotFound();

            user.FullName = request.FullName;
            user.Email = request.Email;
            user.Role = request.Role;
            user.Title = request.Title;
            user.Department = request.Department;
            user.IsActive = request.IsActive;

            return Ok(user);
        }


        // DELETE api/admin/users/{id}
        [HttpDelete("{id}")]
        public IActionResult Delete(string id)
        {
            var user = Users.FirstOrDefault(x => x.Id == id);

            if (user == null)
                return NotFound();

            Users.Remove(user);

            return NoContent();
        }
    }
}