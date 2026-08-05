using LIMS_Domain.Common;

namespace LIMS_Domain.Entities
{
    public class MeasurementUnit : BaseEntity
    {
        public string Name { get; private set; } = string.Empty;

        public string Symbol { get; private set; } = string.Empty;

        public string? Description { get; private set; }

        // Navigation Property
        public ICollection<AnalysisParameter> AnalysisParameters { get; private set; }
            = new List<AnalysisParameter>();

        private MeasurementUnit()
        {
        }

        public static Result<MeasurementUnit> Create(
            string name,
            string symbol,
            string? description)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<MeasurementUnit>.Failure("Measurement unit name is required.",Result.FailedReasonEnum.Validation);

            if (string.IsNullOrWhiteSpace(symbol))
                return Result<MeasurementUnit>.Failure("Measurement unit symbol is required.",Result.FailedReasonEnum.Validation);

            var unit = new MeasurementUnit
            {
                Name = name.Trim(),
                Symbol = symbol.Trim(),
                Description = description?.Trim()
            };

            return Result<MeasurementUnit>.Success(unit);
        }

        public Result<MeasurementUnit> Update(string name,string symbol,string? description)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<MeasurementUnit>.Failure("Measurement unit name is required.",Result.FailedReasonEnum.Validation);

            if (string.IsNullOrWhiteSpace(symbol))
                return Result<MeasurementUnit>.Failure("Measurement unit symbol is required.",Result.FailedReasonEnum.Validation);

            Name = name.Trim();
            Symbol = symbol.Trim();
            Description = description?.Trim();

            return Result<MeasurementUnit>.Success(this);
        }

        public Result Delete()
        {
            return Result.Success();
        }
    }
}