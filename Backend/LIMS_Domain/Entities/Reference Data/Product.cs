using System.Runtime.CompilerServices;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using static LIMS_Domain.Common.Result;

namespace LIMS_Domain.Entities;

public class Product : AuditableEntity
{
    // Required by EF Core
    private Product() { }

    public string Name { get; private set; } = string.Empty;

    public string Code { get; private set; } = string.Empty;

    public string Category { get; private set; } = string.Empty;

    public string? Description { get; private set; }

    // Navigation Properties

    public ICollection<ProductPhase> ProductPhases { get; } = new List<ProductPhase>();

    public ICollection<SampleRequest> SampleRequests { get; } = new List<SampleRequest>();


    // Factory

    public static Result<Product> Create(string name, string code, string category, string? description)
    {
        var product = new Product();

        var result = product.Rename(name);
        if (result.IsFailure)
            return Result<Product>.Failure(result.Error!, result.Reason);

        result = product.ChangeCode(code);
        if (result.IsFailure)
            return Result<Product>.Failure(result.Error!, result.Reason);

        result = product.ChangeCategory(category);
        if (result.IsFailure)
            return Result<Product>.Failure(result.Error!, result.Reason);

        product.ChangeDescription(description);

        product.CreatedAt = DateTime.UtcNow;
        //product.CreatedBy



        return Result<Product>.Success(product);
    }


    public Result Update(string name, string? description)
    {
        var result = this.Rename(name);
        if (result.IsFailure)
            return Result.Failure(result.Error!, result.Reason);

        this.ChangeDescription(description);

        return Result.Success("Product Updated Successfully.");
    }



    public Result Delete()
    {
        //business Logic
        if (Id <= 0 || !string.IsNullOrEmpty(this.Name))
            return Result.Success("Product Deleted Successfully.");
            
         return Result.Failure("Cannot Delete Product.",Result.FailedReasonEnum.Unauthorized);
    
    }


    // Business Methods

    public Result Rename(string name)
    {
        if (string.IsNullOrWhiteSpace(name))
            return Result.Failure("Product name is required.", FailedReasonEnum.Validation);

        if (name.Length > 100)
            return Result.Failure("Product name cannot exceed 100 characters.", FailedReasonEnum.Validation);

        Name = name.Trim();

        return Result.Success();
    }

    public Result ChangeCode(string code)
    {
        if (string.IsNullOrWhiteSpace(code))
            return Result.Failure("Product code is required.", FailedReasonEnum.Validation);

        if (code.Length > 50)
            return Result.Failure("Product code cannot exceed 50 characters.", FailedReasonEnum.Validation);

        Code = code.Trim().ToUpperInvariant();

        return Result.Success();
    }

    public Result ChangeCategory(string category)
    {
        if (string.IsNullOrWhiteSpace(category))
            return Result.Failure("Product category is required.", FailedReasonEnum.Validation);

        if (category.Length > 100)
            return Result.Failure("Product category cannot exceed 100 characters.", FailedReasonEnum.Validation);

        Category = category.Trim();

        return Result.Success();
    }

    public void ChangeDescription(string? description)
    {
        Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
    }
}