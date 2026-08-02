using LIMS_Application.Common.Interfaces;
using LIMS_Application.Laboratory.DTOs;
using LIMS_Application.Laboratory.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Laboratories
{
    public class LaboratoryService : ILaboratoryService
    {
        private readonly ILaboratoryRepository _repository;
        private readonly IDatabaseContext _dbContext;

        public LaboratoryService(
            ILaboratoryRepository repository,
            IDatabaseContext databaseContext)
        {
            _repository = repository;
            _dbContext = databaseContext;
        }

        public async Task<Result<IEnumerable<LaboratoryDto>>> GetAllAsync()
        {
            var laboratories = await _repository.GetAllAsync();

            return Result<IEnumerable<LaboratoryDto>>.Success(laboratories.Select(ConvertToDto));
        }

        public async Task<Result<LaboratoryDto>> GetByIdAsync(int id)
        {
            var laboratory = await _repository.GetByIdAsync(id);

            if (laboratory == null)
                return Result<LaboratoryDto>.Failure(
                    "No laboratory exists with this Id.",
                    Result.FailedReasonEnum.NotFound);

            return Result<LaboratoryDto>.Success(ConvertToDto(laboratory));
        }

        public async Task<Result<LaboratoryDto>> CreateAsync(CreateLaboratoryRequest request)
        {
            if (await _repository.ExistsByNameAsync(request.Name))
            {
                return Result<LaboratoryDto>.Failure(
                    "A laboratory with the same name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            var laboratoryResult = LIMS_Domain.Entities.Laboratory.Create(
                request.Name,
                request.Description);

            if (laboratoryResult.IsFailure)
                return Result<LaboratoryDto>.Failure(
                    laboratoryResult.Error!,
                    laboratoryResult.Reason);

            await _repository.AddAsync(laboratoryResult.Value!);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result<LaboratoryDto>.Failure(
                    saveResult.Error!,
                    saveResult.Reason);

            return Result<LaboratoryDto>.Success(
                ConvertToDto(laboratoryResult.Value!));
        }

        public async Task<Result<LaboratoryDto>> UpdateAsync(UpdateLaboratoryRequest request)
        {
            var laboratory = await _repository.GetByIdAsync(request.Id);

            if (laboratory == null)
            {
                return Result<LaboratoryDto>.Failure(
                    "No laboratory exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            if (await _repository.ExistsByNameExceptIdAsync(request.Name, request.Id))
            {
                return Result<LaboratoryDto>.Failure(
                    "A laboratory with the same name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            var updateResult = laboratory.Update(
                request.Name,
                request.Description);

            if (updateResult.IsFailure)
                return Result<LaboratoryDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);

            _repository.Update(updateResult.Value!);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result<LaboratoryDto>.Failure(
                    saveResult.Error!,
                    saveResult.Reason);

            return Result<LaboratoryDto>.Success(
                ConvertToDto(updateResult.Value!));
        }

        public async Task<Result> DeleteAsync(int id)
        {
            var laboratory = await _repository.GetByIdAsync(id);

            if (laboratory == null)
            {
                return Result.Failure(
                    "No laboratory exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var deleteResult = laboratory.Delete();

            if (deleteResult.IsFailure)
                return Result.Failure(
                    deleteResult.Error!,
                    deleteResult.Reason);

            _repository.Delete(laboratory);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
                return Result.Failure(
                    saveResult.Error!,
                    saveResult.Reason);

            return Result.Success();
        }

        private static LaboratoryDto ConvertToDto(LIMS_Domain.Entities.Laboratory laboratory)
        {
            return new LaboratoryDto
            {
                Id = laboratory.Id,
                Name = laboratory.Name,
                Description = laboratory.Description
            };
        }
    }
}