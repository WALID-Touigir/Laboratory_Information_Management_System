using LIMS_Application.Collection__Point.DTOs;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.CollectionPoints
{
    public class CollectionPointService : ICollectionPointService
    {
        private readonly ICollectionPointRepository _repository;
        private readonly IDatabaseContext _dbContext;

        public CollectionPointService(
            ICollectionPointRepository repository,
            IDatabaseContext databaseContext)
        {
            _repository = repository;
            _dbContext = databaseContext;
        }

        public async Task<Result<List<CollectionPointDto>>> GetAllAsync()
        {
            var collectionPoints = await _repository.GetAll();

            return Result<List<CollectionPointDto>>.Success(collectionPoints);
        }

        public async Task<Result<CollectionPointDto>> GetByIdAsync(int id)
        {
            var collectionPoint = await _repository.GetByIdAsync(id);

            if (collectionPoint == null)
                return Result<CollectionPointDto>.Failure(
                    "No Collection Point exists with this Id.",
                    Result.FailedReasonEnum.NotFound);

            return Result<CollectionPointDto>.Success(
                ConvertingFromCollectionPointToDto(collectionPoint));
        }

        public async Task<Result<CollectionPointDto>> CreateAsync(CreateCollectionPointRequest dto)
        {
            var exists = await _repository.ExistsByNameAsync(dto.Name);

            if (exists)
                return Result<CollectionPointDto>.Failure(
                    "A Collection Point with the same name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);

            var collectionPointResult =CollectionPoint.Create(dto.Name,dto.IsActive, dto.Description);

            if (collectionPointResult.IsFailure)
                return Result<CollectionPointDto>.Failure(
                    collectionPointResult.Error!,
                    collectionPointResult.Reason);

            await _repository.AddAsync(collectionPointResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<CollectionPointDto>.Failure(
                    savingResult.Error!,
                    savingResult.Reason);

            return Result<CollectionPointDto>.Success(
                ConvertingFromCollectionPointToDto(collectionPointResult.Value!));
        }

        public async Task<Result<CollectionPointDto>> UpdateAsync(int Id, UpdateCollectionPointRequest dto)
        {
            var collectionPoint = await _repository.GetByIdAsync(Id);

            if (collectionPoint == null)
                return Result<CollectionPointDto>.Failure(
                    "No Collection Point exists with this Id.",
                    Result.FailedReasonEnum.NotFound);

            var updateResult = collectionPoint.Update(dto.Name, dto.IsActive,dto.Description);

            if (updateResult.IsFailure)
                return Result<CollectionPointDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);

            _repository.Update(updateResult.Value!);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result<CollectionPointDto>.Failure(
                    savingResult.Error!,
                    savingResult.Reason);

            return Result<CollectionPointDto>.Success(
                ConvertingFromCollectionPointToDto(updateResult.Value!));
        }

        public async Task<Result> DeleteAsync(int id)
        {
            var collectionPoint = await _repository.GetByIdAsync(id);

            if (collectionPoint == null)
                return Result.Failure(
                    "No Collection Point exists with this Id.",
                    Result.FailedReasonEnum.NotFound);

            var result = collectionPoint.Delete();

            if (result.IsFailure)
                return Result.Failure(
                    result.Error!,
                    result.Reason);

            _repository.Delete(collectionPoint);

            var savingResult = await _dbContext.SaveChangesAsync();

            if (savingResult.IsFailure)
                return Result.Failure(
                    savingResult.Error!,
                    savingResult.Reason);

            return Result.Success();
        }

        private CollectionPointDto ConvertingFromCollectionPointToDto(CollectionPoint collectionPoint)
        {
            return new CollectionPointDto
            {
                Id = collectionPoint.Id,
                Name = collectionPoint.Name,
                IsActive = collectionPoint.IsActive
            };
        }
    }
}