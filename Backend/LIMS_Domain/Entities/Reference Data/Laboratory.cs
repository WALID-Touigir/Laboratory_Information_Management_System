using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using LIMS_Domain.Entities.Security;

namespace LIMS_Domain.Entities
{
    public class Laboratory : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Navigation Properties


        public ICollection<User> Users { get; set; } = new List<User>();
        public ICollection<SampleRequest> SampleRequests { get; set; }
            = new List<SampleRequest>();




        public static Result<Laboratory> Create(
           string name,
           string? description)
        {
            var laboratory = new Laboratory();

            var result = laboratory.Rename(name);
            if (result.IsFailure)
                return Result<Laboratory>.Failure(result.Error!, result.Reason);

            result = laboratory.ChangeDescription(description);
            if (result.IsFailure)
                return Result<Laboratory>.Failure(result.Error!, result.Reason);

            return Result<Laboratory>.Success(laboratory);
        }

        public Result<Laboratory> Update(
            string name,
            string? description)
        {
            var result = Rename(name);
            if (result.IsFailure)
                return Result<Laboratory>.Failure(result.Error!, result.Reason);

            result = ChangeDescription(description);
            if (result.IsFailure)
                return Result<Laboratory>.Failure(result.Error!, result.Reason);

            return Result<Laboratory>.Success(this);
        }

        public Result Delete()
        {
            if (Id <= 0)
                return Result.Failure(
                    "Cannot delete laboratory.",
                    Result.FailedReasonEnum.Validation);

            return Result.Success();
        }

        public Result Rename(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result.Failure(
                    "Laboratory name is required.",
                    Result.FailedReasonEnum.Validation);

            if (name.Length > 100)
                return Result.Failure(
                    "Laboratory name cannot exceed 100 characters.",
                    Result.FailedReasonEnum.Validation);

            Name = name.Trim();

            return Result.Success();
        }

        public Result ChangeDescription(string? description)
        {
            if (string.IsNullOrWhiteSpace(description))
            {
                Description = null;
                return Result.Success();
            }

            if (description.Length > 500)
                return Result.Failure(
                    "Laboratory description cannot exceed 500 characters.",
                    Result.FailedReasonEnum.Validation);

            Description = description.Trim();

            return Result.Success();
        }

    }
}
