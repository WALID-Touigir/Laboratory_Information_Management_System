using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities;

public class CollectionPoint : AuditableEntity
{
    public string Name { get; set; } = string.Empty;

    public string? Description { get; set; }

    public bool IsActive { get; set; } = true;

    public ICollection<SampleRequest> SampleRequests { get; set; } = new List<SampleRequest>();


    //====================================================
    // CREATE
    //====================================================

    public static Result<CollectionPoint> Create(string name,bool isActive,string? description)
    {
        var collectionPoint = new CollectionPoint();

        var result = collectionPoint.Rename(name);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        result = collectionPoint.ChangeDescription(description);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        result = collectionPoint.SetIsActive(isActive);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        return Result<CollectionPoint>.Success(collectionPoint);
    }


    //====================================================
    // UPDATE
    //====================================================

    public Result<CollectionPoint> Update(
        string name,
        bool isActive,
        string? description)
    {
        var result = Rename(name);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        result = ChangeDescription(description);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        result = SetIsActive(isActive);
        if (result.IsFailure)
            return Result<CollectionPoint>.Failure(result.Error!, result.Reason);

        return Result<CollectionPoint>.Success(this);
    }


    //====================================================
    // DELETE
    //====================================================

    public Result Delete()
    {
        // Business rules can be added here later

        if (Id <= 0)
            return Result.Failure(
                "Cannot delete Collection Point.",
                Result.FailedReasonEnum.Validation);

        return Result.Success();
    }


    //====================================================
    // BUSINESS METHODS
    //====================================================

    public Result Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return Result.Failure(
                "Collection Point name is required.",
                Result.FailedReasonEnum.Validation);

        if (name.Length > 100)
            return Result.Failure(
                "Collection Point name cannot exceed 100 characters.",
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

        if (description.Length > 250)
            return Result.Failure(
                "Description cannot exceed 250 characters.",
                Result.FailedReasonEnum.Validation);

        Description = description.Trim();

        return Result.Success();
    }

    public Result SetIsActive(bool isActive)
    {
        IsActive = isActive;

        return Result.Success();
    }
}