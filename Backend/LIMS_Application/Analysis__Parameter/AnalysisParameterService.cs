using LIMS_Application.Analysis__Parameter.DTOs;
using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Application.Phase__AnalysisType.Interfaces;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Analysis__Parameter
{
    public class AnalysisParameterService : IAnalysisParameterService
    {
        private readonly IAnalysisParameterRepository _repository;
        private readonly IAnalysisTypeRepository _analysisTypeRepository;
        private readonly IDatabaseContext _dbContext;
        private readonly IMeasurementUnitRepository _measurementUnitRepository;

        public AnalysisParameterService(
            IAnalysisParameterRepository repository,
            IAnalysisTypeRepository analysisTypeRepository,
            IMeasurementUnitRepository measurementUnitRepository,
            IDatabaseContext databaseContext)
        {
            _repository = repository;
            _analysisTypeRepository = analysisTypeRepository;
            _measurementUnitRepository = measurementUnitRepository;
            _dbContext = databaseContext;
        }


        public async Task<Result<AnalysisParameterDto>> CreateAsync(CreateAnalysisParameterRequest request)
        {
            if (await _analysisTypeRepository.GetByIdAsync(request.AnalysisTypeId) == null)
            {
                return Result<AnalysisParameterDto>.Failure("Analysis Type does not exist.", Result.FailedReasonEnum.NotFound);
            }

            if (request.MeasurementUnitId.HasValue && await _measurementUnitRepository.GetByIdAsync(request.MeasurementUnitId.Value) == null)
            {
                return Result<AnalysisParameterDto>.Failure("Measurement Unit does not exist.", Result.FailedReasonEnum.NotFound);
            }

            if (await _repository.ExistsAsync(request.AnalysisTypeId, request.Name))
            {
                return Result<AnalysisParameterDto>.Failure("An Analysis Parameter with this name already exists.", Result.FailedReasonEnum.BusinnessLogic);
            }

            var createResult = AnalysisParameter.Create(
                request.AnalysisTypeId,
                request.MeasurementUnitId,
                request.Name,
                request.MinVal,
                request.MaxVal,
                request.DisplayOrder);

            if (createResult.IsFailure)
            {
                return Result<AnalysisParameterDto>.Failure(
                    createResult.Error!,
                    createResult.Reason);
            }

            await _repository.AddAsync(createResult.Value!);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result<AnalysisParameterDto>.Failure(
                    saveResult.Error!,
                    saveResult.Reason);
            }

            return Result<AnalysisParameterDto>
                .Success(ConvertToDto(createResult.Value!));
        }


        public async Task<Result<List<AnalysisParameterDto>>> GetAllAsync()
        {
            var parameters = await _repository.GetAllAsync();

            return Result<List<AnalysisParameterDto>>
                .Success(parameters.Select(ConvertToDto).ToList());
        }

        public async Task<Result<AnalysisParameterDto>> GetByIdAsync(int id)
        {
            var parameter = await _repository.GetByIdAsync(id);

            if (parameter == null)
            {
                return Result<AnalysisParameterDto>.Failure("No Analysis Parameter exists with this Id.", Result.FailedReasonEnum.NotFound);
            }

            return Result<AnalysisParameterDto>.Success(ConvertToDto(parameter));
        }

        public async Task<Result<AnalysisParameterDto>> UpdateAsync(int id,UpdateAnalysisParameterRequest request)
        {
            var parameter = await _repository.GetByIdAsync(id);

            if (parameter == null)
            {
                return Result<AnalysisParameterDto>.Failure(
                    "No Analysis Parameter exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            if (await _analysisTypeRepository.GetByIdAsync(request.AnalysisTypeId) == null)
            {
                return Result<AnalysisParameterDto>.Failure(
                    "Analysis Type does not exist.",
                    Result.FailedReasonEnum.NotFound);
            }

            if (request.MeasurementUnitId.HasValue &&
                await _measurementUnitRepository.GetByIdAsync(request.MeasurementUnitId.Value) == null)
            {
                return Result<AnalysisParameterDto>.Failure(
                    "Measurement Unit does not exist.",
                    Result.FailedReasonEnum.NotFound);
            }

            var updateResult = parameter.Update(
                request.AnalysisTypeId,
                request.MeasurementUnitId,
                request.Name,
                request.MinVal,
                request.MaxVal,
                request.DisplayOrder);

            if (updateResult.IsFailure)
            {
                return Result<AnalysisParameterDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);
            }

            _repository.Update(parameter);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result<AnalysisParameterDto>.Failure(
                    saveResult.Error!,
                    saveResult.Reason);
            }

            return Result<AnalysisParameterDto>.Success(ConvertToDto(parameter));
        }

        public async Task<Result> DeleteAsync(int id)
        {
            var parameter = await _repository.GetByIdAsync(id);

            if (parameter == null)
            {
                return Result.Failure(
                    "No Analysis Parameter exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var deleteResult = parameter.Delete();

            if (deleteResult.IsFailure)
            {
                return Result.Failure(deleteResult.Error!, deleteResult.Reason);
            }

            _repository.Delete(parameter);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result.Failure(
                    saveResult.Error!,
                    saveResult.Reason);
            }

            return Result.Success();
        }

        private static AnalysisParameterDto ConvertToDto(AnalysisParameter parameter)
        {
            return new AnalysisParameterDto
            {
                Id = parameter.Id,
                Name = parameter.Name,
                AnalysisTypeId = parameter.AnalysisTypeId.Value,
                UnitSymbole = parameter.MeasurementUnit?.Name ?? string.Empty,
                MinimumValue = parameter.MinimumValue ?? 0,
                MaximumValue = parameter.MaximumValue ?? 0,
                DisplayOrder = parameter.DisplayOrder
            };
        }
    }
}