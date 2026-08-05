using LIMS_Application.Common.Interfaces;
using LIMS_Application.Measurement__Unit.DTOs;
using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Measurement__Unit
{
    public class MeasurementUnitService : IMeasurementUnitService
    {
        private readonly IMeasurementUnitRepository _repository;
        private readonly IDatabaseContext _dbContext;

        public MeasurementUnitService(
            IMeasurementUnitRepository repository,
            IDatabaseContext databaseContext)
        {
            _repository = repository;
            _dbContext = databaseContext;
        }

        public async Task<Result<List<MeasurementUnitDto>>> GetAll()
        {
            var units = await _repository.GetAll();

            return Result<List<MeasurementUnitDto>>.Success(
                units.Select(ConvertToDto).ToList());
        }

        public async Task<Result<MeasurementUnitDto>> GetById(int id)
        {
            var unit = await _repository.GetByIdAsync(id);

            if (unit == null)
                return Result<MeasurementUnitDto>.Failure(
                    "No Measurement Unit exists with this Id.",
                    Result.FailedReasonEnum.NotFound);

            return Result<MeasurementUnitDto>.Success(ConvertToDto(unit));
        }

        public async Task<Result<MeasurementUnitDto>> Create(CreateMeasurementUnitRequest request)
        {
            if (await _repository.ExistsByNameAsync(request.Name))
            {
                return Result<MeasurementUnitDto>.Failure(
                    "A measurement unit with this name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            if (await _repository.ExistsBySymbolAsync(request.Symbol))
            {
                return Result<MeasurementUnitDto>.Failure(
                    "A measurement unit with this symbol already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            var createResult = MeasurementUnit.Create(
                request.Name,
                request.Symbol,
                request.Description);

            if (createResult.IsFailure)
                return Result<MeasurementUnitDto>.Failure(
                    createResult.Error!,
                    createResult.Reason);

            await _repository.AddAsync(createResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<MeasurementUnitDto>.Failure(
                    savingResult.Error!,
                    savingResult.Reason);

            return Result<MeasurementUnitDto>.Success(
                ConvertToDto(createResult.Value!));
        }

        public async Task<Result<MeasurementUnitDto>> Update(int id, UpdateMeasurementUnitRequest request)
        {
            var unit = await _repository.GetByIdAsync(id);

            if (unit == null)
            {
                return Result<MeasurementUnitDto>.Failure(
                    "No Measurement Unit exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var updateResult = unit.Update(
                request.Name,
                request.Symbol,
                request.Description);

            if (updateResult.IsFailure)
            {
                return Result<MeasurementUnitDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);
            }

            _repository.Update(updateResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
            {
                return Result<MeasurementUnitDto>.Failure(
                    savingResult.Error!,
                    savingResult.Reason);
            }

            return Result<MeasurementUnitDto>.Success(
                ConvertToDto(updateResult.Value!));
        }

        public async Task<Result> Delete(int id)
        {
            var unit = await _repository.GetByIdAsync(id);

            if (unit == null)
            {
                return Result.Failure(
                    "No Measurement Unit exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var deleteResult = unit.Delete();

            if (deleteResult.IsFailure)
            {
                return Result.Failure(
                    deleteResult.Error!,
                    deleteResult.Reason);
            }

            _repository.Delete(unit);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
            {
                return Result.Failure(
                    savingResult.Error!,
                    savingResult.Reason);
            }

            return Result.Success();
        }

        private static MeasurementUnitDto ConvertToDto(MeasurementUnit unit)
        {
            return new MeasurementUnitDto
            {
                Id = unit.Id,
                Name = unit.Name,
                Symbol = unit.Symbol,
                Description = unit.Description
            };
        }
    }
}