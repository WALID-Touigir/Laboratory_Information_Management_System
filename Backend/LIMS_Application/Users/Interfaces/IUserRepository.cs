using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Products.DTOs;
using LIMS_Application.Users.DTOs;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Users.Interfaces
{
    public interface IUserRepository
    {

        Task<List<UserDto>> GetAll();
        Task<bool> ExistsByPublicIdAsync(string publicId);
        Task<bool> ExistsByEmailAsync(string email);
        Task<bool> ExistsByIdAsync(int Id);

        Task AddAsync(User product);
        void Update(User product);
        void Delete(User product);
        Task<User> GetByIdAsync(int Id);
        Task<User> GetByPublicIdAsync(string publicId);
        Task<List<User>> GetUsersAsync();

    }
}
