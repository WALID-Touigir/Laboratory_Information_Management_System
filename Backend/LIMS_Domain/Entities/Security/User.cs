using System;
using System.Collections.Generic;
using System.Text;
using System.Xml.Linq;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using static LIMS_Domain.Common.Result;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Domain.Entities.Security
{
    public class User : AuditableEntity
    {

        public string PublicId { get; set; } = null!;
        public int? LaboratoryId { get; set; }
        public Laboratory? Laboratory { get; set; }
        public string FullName { get; set; } = null!;

        public string Email { get; set; } = null!;

        public string PasswordHash { get; set; } = null!;

        public bool IsActive { get; set; } = true;

        public enUserRole Role { get; set; }

        public string Title { get; set; } = null!;

        public string? Department { get; set; } = null;

        public ICollection<SampleRequest> CreatedSampleRequests { get; set; }
            = new List<SampleRequest>();

        public ICollection<RefreshToken> RefreshTokens { get; set; } = new List<RefreshToken>();
        public ICollection<SampleRequest> UpdatedSampleRequests { get; set; }
            = new List<SampleRequest>();



        public Result ChangeEmail(string email)
        {
            if (string.IsNullOrWhiteSpace(email))
                return Result.Failure("User Email is required.", FailedReasonEnum.Validation);
            
            if (string.IsNullOrWhiteSpace(email) || !System.Net.Mail.MailAddress.TryCreate(email, out _))
            {
                return Result.Failure("A Valid Email is required.", FailedReasonEnum.Validation);
            }
            if (email.Length > 100)
                return Result.Failure("User Email cannot exceed 100 characters.", FailedReasonEnum.Validation);

            Email = email.Trim();

            return Result.Success();
        }

        public Result ChangePasswordHash(string passwordHash)
        {
            if (string.IsNullOrWhiteSpace(passwordHash))
                return Result.Failure("User Password is required.", FailedReasonEnum.Validation);

            if (passwordHash.Length > 150)
                return Result.Failure("User Password cannot exceed 150 characters.", FailedReasonEnum.Validation);

            PasswordHash = passwordHash.Trim();

            return Result.Success();
        }


        public Result<string> GeneratePublicId()
        {
            string publicId = Guid.NewGuid().ToString().Replace("-", "");

            return Result<string>.Success(publicId);
        }

        public static Result<User> Create(string FullName, int? laboratoryId, string email, string passwordHash, bool isActive, enUserRole role, string title, string? department)
        {
            var user = new User();

            user.PublicId = user.GeneratePublicId().Value!;
            user.LaboratoryId = laboratoryId;

            var result = user.Rename(FullName);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.ChangeEmail(email);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.ChangePasswordHash(passwordHash);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.SetIsActive(isActive);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.SetRole(role);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.ChangeTitle(title);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = user.ChangeDepartment(department);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            return Result<User>.Success(user);
        }


        public Result ChangeTitle(string title)
        {
            if (string.IsNullOrWhiteSpace(title))
                return Result.Failure("User Title is required.", FailedReasonEnum.Validation);

            if (title.Length > 100)
                return Result.Failure("User title cannot exceed 150 characters.", FailedReasonEnum.Validation);

            Title = title.Trim();

            return Result.Success();
        }


        public Result ChangeDepartment(string? department)
        {
            if (string.IsNullOrWhiteSpace(department))
                return Result.Success();

            if (department.Length > 50)
                return Result.Failure("User department cannot exceed 50 characters.", FailedReasonEnum.Validation);

            Department = department.Trim();

            return Result.Success();
        }

        public Result SetRole(enUserRole role)
        {
            Role = role;
            return Result.Success();
        }


        public Result SetIsActive(bool active)
        {
            IsActive = active;
            return Result.Success();
        }


        public Result<User> Update(string fullName, int? laboratoryId, string email, string passwordHash, bool isActive, enUserRole role, string title, string? department)
        {
            LaboratoryId = laboratoryId;


            var result = Rename(fullName);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = ChangeEmail(email);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = ChangePasswordHash(passwordHash);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = SetIsActive(isActive);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = SetRole(role);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = ChangeTitle(title);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            result = ChangeDepartment(department);
            if (result.IsFailure)
                return Result<User>.Failure(result.Error!, result.Reason);

            return Result<User>.Success(this);
        }



        public Result Delete()
        {
            //business Logic
            if (Id <= 0 || string.IsNullOrEmpty(this.PublicId))
                return Result.Failure("Cannot Delete User.", Result.FailedReasonEnum.Validation);

                return Result.Success();

        }


        // Business Methods

        public Result Rename(string fullName)
        {
            if (string.IsNullOrWhiteSpace(fullName))
                return Result.Failure("User name is required.", FailedReasonEnum.Validation);

            if (fullName.Length > 50)
                return Result.Failure("User name cannot exceed 100 characters.", FailedReasonEnum.Validation);

            FullName = fullName.Trim();

            return Result.Success();
        }



    }
}
