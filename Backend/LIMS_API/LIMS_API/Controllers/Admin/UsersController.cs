using LIMS_API.Controllers.Authentication;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Common.Result;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/users")]
    public class UsersController : ControllerBase
    {
        List<UserDto> Users = new List<UserDto>();
        private readonly IUserService _userService;
        public UsersController(IUserService userService) 
        {
            _userService = userService;
        }


        // GET api/admin/users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
        {

            return Ok(_userService.GetAll());
        }



        [HttpPost]
        public async Task<ActionResult<UserDto>> Create(CreateUserDto request)  //CreateUserRequest
        {
            var result = await _userService.Create(request);

            if (result.IsFailure)
            {
                if (result.Reason == FailedReasonEnum.Validation)
                    return BadRequest();

                return Unauthorized();
            }
            return Ok(result.Value);
        }



        // PUT api/admin/users/{id}
        [HttpPut("{id}")]
        public async Task<ActionResult<UserDto>> Update(string id, [FromBody] UpdateUserDto request) //UpdateUserRequest
        {
            if(id != request.PublicId)
            {
                return BadRequest("The provided ID does not match the route ID.");
            }

            var result = await _userService.Update(request);

            if (result.IsFailure)
            {
                if (result.Reason == FailedReasonEnum.Validation)
                    return BadRequest();

                return Unauthorized();
            }
            return Ok(result.Value);

        }


        // DELETE api/admin/users/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(string id)
        {
            var result = await _userService.Delete(id);

            if(result.IsFailure)
            {
                if (result.Reason == FailedReasonEnum.NotFound)
                    return NotFound();

                return BadRequest();
            }
            return NoContent();
        }
    }
}