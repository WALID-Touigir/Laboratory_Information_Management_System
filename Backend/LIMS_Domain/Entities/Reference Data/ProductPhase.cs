using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities
{
    public class ProductPhase : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        // Foreign Key
        public int ProductId { get; set; }

        // Navigation Property
        public Product Product { get; set; } = null!;

        // Navigation Properties
        public ICollection<PhaseAnalysisType> PhaseAnalysisTypes { get; set; }
            = new List<PhaseAnalysisType>();

        public ICollection<SampleRequest> SampleRequests { get; set; }
            = new List<SampleRequest>();



        private ProductPhase()
        {
        }

        public static Result<ProductPhase> Create(
            int productId,
            string name,
            string? description)
        {
            if (productId <= 0)
            {
                return Result<ProductPhase>.Failure(
                    "Product is required.",
                    Result.FailedReasonEnum.Validation);
            }

            if (string.IsNullOrWhiteSpace(name))
            {
                return Result<ProductPhase>.Failure(
                    "Product Phase name is required.",
                    Result.FailedReasonEnum.Validation);
            }

            var productPhase = new ProductPhase
            {
                ProductId = productId,
                Name = name.Trim(),
                Description = description?.Trim()
            };

            return Result<ProductPhase>.Success(productPhase);
        }


        public Result<ProductPhase> Update(
            int productId,
            string name,
            string? description)
        {
            if (productId <= 0)
            {
                return Result<ProductPhase>.Failure(
                    "Product is required.",
                    Result.FailedReasonEnum.Validation);
            }

            if (string.IsNullOrWhiteSpace(name))
            {
                return Result<ProductPhase>.Failure(
                    "Product Phase name is required.",
                    Result.FailedReasonEnum.Validation);
            }

            ProductId = productId;
            Name = name.Trim();
            Description = description?.Trim();

            return Result<ProductPhase>.Success(this);
        }


        public Result Delete()
        {
            return Result.Success();
        }

    }
}
