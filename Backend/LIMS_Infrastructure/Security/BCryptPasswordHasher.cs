using System;
using System.Collections.Generic;
using System.Text;
using BCrypt.Net;
using LIMS_Application.Users.Interfaces;

namespace LIMS_Infrastructure.Security
{

    public class BCryptPasswordHasher : IPasswordHasher
    {
        public string Hash(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        public bool Verify(string password, string passwordHash)
        {
            return BCrypt.Net.BCrypt.Verify(password, passwordHash);
        }
    }
}
