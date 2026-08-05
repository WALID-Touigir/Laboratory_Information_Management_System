using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using LIMS_Domain.Entities.Security;

namespace LIMS_Domain.Entities
{
    public class AnalysisType : AuditableEntity
    {
        public string Name { get; private set; } = string.Empty;

        public string? Description { get; private set; }

        public ICollection<AnalysisParameter> AnalysisParameters { get; private set; }
            = new List<AnalysisParameter>();

        public ICollection<PhaseAnalysisType> PhaseAnalysisTypes { get; private set; }
            = new List<PhaseAnalysisType>();

        public ICollection<SampleRequest> SampleRequests { get; private set; }
            = new List<SampleRequest>();

        private AnalysisType()
        {
        }

        public static Result<AnalysisType> Create(string name,string? description, int userId)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<AnalysisType>.Failure(
                    "Analysis Type name is required.",
                    Result.FailedReasonEnum.Validation);

            var analysisType = new AnalysisType
            {
                Name = name.Trim(),
                Description = description?.Trim(),
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userId
            };

            return Result<AnalysisType>.Success(analysisType);
        }

        public Result<AnalysisType> Update(string name,string? description, int userId)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<AnalysisType>.Failure(
                    "Analysis Type name is required.",
                    Result.FailedReasonEnum.Validation);

            Name = name.Trim();
            Description = description?.Trim();

            UpdatedAt = DateTime.UtcNow;
            UpdatedBy = userId;


            return Result<AnalysisType>.Success(this);
        }

        public Result Delete()
        {
            return Result.Success();
        }
    }
}