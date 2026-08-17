using LIMS_API.Controllers.Authentication;
using LIMS_API.Controllers.Authentication.DTO;
using LIMS_API.Controllers.Common;
using LIMS_Application.Users.DTOs;
using LIMS_Application.Users.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using static LIMS_Domain.Common.Result;

namespace LIMS_API.Controllers.Admin
{
    [ApiController]
    [Route("api/admin/users")]
    [Authorize]
    public class UsersController : BaseApiController
    {
        private readonly IUserService _userService;
        public UsersController(IUserService userService) 
        {
            _userService = userService;
        }


        // GET api/admin/users
        [HttpGet]
        public async Task<ActionResult<IEnumerable<UserDto>>> GetAll()
        {
            return Ok(await _userService.GetAll());
        }



        [HttpPost]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<UserDto>> Create(CreateUserDto request)  //CreateUserRequest
        {
            var result = await _userService.Create(request);

            return HandleResult(result);

        }



        // PUT api/admin/users/{id}
        [HttpPut("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<ActionResult<UserDto>> Update(string id, [FromBody] UpdateUserDto request) //UpdateUserRequest
        {
            if(id != request.PublicId)
            {
                return BadRequest("The provided ID does not match the route ID.");
            }

            var result = await _userService.Update(request);

            return HandleResult(result);
        }


        // DELETE api/admin/users/{id}
        [HttpDelete("{id}")]
        [Authorize(Roles = "Administrator")]

        public async Task<IActionResult> Delete(string id)
        {
            var result = await _userService.Delete(id);

            return HandleResult(result);
        }
    }
}