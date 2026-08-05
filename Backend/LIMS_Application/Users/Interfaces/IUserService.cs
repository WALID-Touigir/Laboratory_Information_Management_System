using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Users.DTOs;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Users.Interfaces
{
    public interface IUserService
    {

        Task<Result<List<UserDto>>> GetAll();

        Task<Result<UserDto>> GetByPublicID(string publicID);

        Task<Result <UserDto>> Create(CreateUserDto user);

        Task<Result <UserDto>> Update(UpdateUserDto user);
        Task<Result> Delete(string id);
        Task<Result<UserDto>> UpdateProfileAsync(string publicId, UpdateProfileRequest request);

    }
}
