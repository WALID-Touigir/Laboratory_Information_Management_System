using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;

namespace LIMS_Domain.Entities
{
    public class AnalysisParameter : BaseEntity
    {
        public string Name { get; set; } = string.Empty;

        public decimal? MinimumValue { get; set; }

        public decimal? MaximumValue { get; set; }

        public int DisplayOrder { get; set; }

        // Foreign Keys

        public int? AnalysisTypeId { get; set; }

        public int? MeasurementUnitId { get; set; }

        // Navigation Properties

        public AnalysisType AnalysisType { get; set; } = null!;

        public MeasurementUnit? MeasurementUnit { get; set; }

        public ICollection<AnalysisResult> AnalysisResults { get; set; } = new List<AnalysisResult>();

        private AnalysisParameter()
        {
        }

        public static Result<AnalysisParameter> Create(int analysisTypeId,int? measurementUnitId,string name,decimal? minimumValue,decimal? maximumValue,int displayOrder)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<AnalysisParameter>.Failure("Analysis Parameter name is required.",Result.FailedReasonEnum.Validation);
            

            if (minimumValue.HasValue &&
                maximumValue.HasValue &&
                minimumValue > maximumValue)
            {
                return Result<AnalysisParameter>.Failure(
                    "Minimum Value cannot be greater than Maximum Value.",
                    Result.FailedReasonEnum.Validation);
            }

            if (displayOrder < 0)
            {
                return Result<AnalysisParameter>.Failure(
                    "Display Order cannot be negative.",
                    Result.FailedReasonEnum.Validation);
            }

            var parameter = new AnalysisParameter
            {
                AnalysisTypeId = analysisTypeId,
                MeasurementUnitId = measurementUnitId,
                Name = name.Trim(),
                MinimumValue = minimumValue,
                MaximumValue = maximumValue,
                DisplayOrder = displayOrder
            };

            return Result<AnalysisParameter>.Success(parameter);
        }

        public Result<AnalysisParameter> Update( int analysisTypeId,int? measurementUnitId,string name,decimal? minimumValue,decimal? maximumValue,int displayOrder)
        {
            if (string.IsNullOrWhiteSpace(name))
                return Result<AnalysisParameter>.Failure("Analysis Parameter name is required.",Result.FailedReasonEnum.Validation);
            

            if (minimumValue.HasValue &&
                maximumValue.HasValue &&
                minimumValue > maximumValue)
            {
                return Result<AnalysisParameter>.Failure(
                    "Minimum Value cannot be greater than Maximum Value.",
                    Result.FailedReasonEnum.Validation);
            }

            if (displayOrder < 0)
            {
                return Result<AnalysisParameter>.Failure(
                    "Display Order cannot be negative.",
                    Result.FailedReasonEnum.Validation);
            }

            AnalysisTypeId = analysisTypeId;
            MeasurementUnitId = measurementUnitId;
            Name = name.Trim();
            MinimumValue = minimumValue;
            MaximumValue = maximumValue;
            DisplayOrder = displayOrder;

            return Result<AnalysisParameter>.Success(this);
        }

        public Result Delete()
        {
            return Result.Success();
        }


    }
}
