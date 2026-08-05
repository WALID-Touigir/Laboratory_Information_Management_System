using LIMS_Application.Common.Interfaces;
using LIMS_Application.Phase__AnalysisType.Interfaces;
using LIMS_Application.Product__Phase.DTOs;
using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Application.Products.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;

namespace LIMS_Application.Product__Phase
{
    public class ProductPhaseService : IProductPhaseService
    {
        private readonly IProductPhaseRepository _repository;
        private readonly IPhaseAnalysisTypeRepository _phaseRepository;
        private readonly IProductRepository _productRepository;
        private readonly IDatabaseContext _dbContext;

        public ProductPhaseService(
            IProductPhaseRepository repository,
            IPhaseAnalysisTypeRepository phaseRepository,
            IProductRepository productRepository,
            IDatabaseContext databaseContext)
        {
            _repository = repository;
            _phaseRepository = phaseRepository;
            _productRepository = productRepository;
            _dbContext = databaseContext;
        }

        public async Task<Result<List<ProductPhaseDto>>> GetAllAsync()
        {
            var phases = await _repository.GetAllAsync();

            return Result<List<ProductPhaseDto>>
                .Success(phases.Select(ConvertToDto).ToList());
        }

        public async Task<Result<ProductPhaseDto>> GetByIdAsync(int id)
        {
            var phase = await _repository.GetByIdAsync(id);

            if (phase == null)
            {
                return Result<ProductPhaseDto>.Failure(
                    "No Product Phase exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            return Result<ProductPhaseDto>
                .Success(ConvertToDto(phase));
        }

        public async Task<Result<ProductPhaseDto>> CreateAsync(CreateProductPhaseRequest request)
        {
            if (!await _productRepository.ExistsByIdAsync(request.ProductId))
            {
                return Result<ProductPhaseDto>.Failure(
                    "Product does not exist.",
                    Result.FailedReasonEnum.NotFound);
            }

            if (await _repository.ExistsAsync(request.ProductId, request.Name))
            {
                return Result<ProductPhaseDto>.Failure(
                    "A Product Phase with this name already exists for this product.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            var createResult = ProductPhase.Create(
                request.ProductId,
                request.Name,
                request.Description);

            if (createResult.IsFailure)
            {
                return Result<ProductPhaseDto>.Failure(
                    createResult.Error!,
                    createResult.Reason);
            }

            await using var transaction =
                await _dbContext.BeginTransactionAsync();

            try
            {
                var phase = createResult.Value!;

                await _repository.AddAsync(phase);

                foreach (var analysisTypeId in request.AnalysisTypeIds.Distinct())
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            ProductPhase = phase,
                            AnalysisTypeId = analysisTypeId
                        });
                }

                var savingResult = await _dbContext.SaveChangesAsync();

                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<ProductPhaseDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }

                await transaction.CommitAsync();

                return Result<ProductPhaseDto>
                    .Success(ConvertToDto(phase));
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result<ProductPhaseDto>.Failure(
                    ex.Message,
                    Result.FailedReasonEnum.BusinnessLogic);
            }
        }

        public async Task<Result<ProductPhaseDto>> UpdateAsync(
            int id,
            UpdateProductPhaseRequest request)
        {
            var phase = await _repository.GetByIdAsync(id);

            if (phase == null)
            {
                return Result<ProductPhaseDto>.Failure(
                    "No Product Phase exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            if (!await _productRepository.ExistsByIdAsync(request.ProductId))
            {
                return Result<ProductPhaseDto>.Failure(
                    "Product does not exist.",
                    Result.FailedReasonEnum.NotFound);
            }

            var updateResult = phase.Update(
                request.ProductId,
                request.Name,
                request.Description);

            if (updateResult.IsFailure)
            {
                return Result<ProductPhaseDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);
            }

            await using var transaction =
                await _dbContext.BeginTransactionAsync();

            try
            {
                var relations =
                    await _phaseRepository.GetByPhaseIdAsync(id);

                _phaseRepository.DeleteRange(relations);

                foreach (var analysisTypeId in request.AnalysisTypeIds.Distinct())
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            ProductPhaseId = id,
                            AnalysisTypeId = analysisTypeId
                        });
                }

                _repository.Update(phase);

                var savingResult =
                    await _dbContext.SaveChangesAsync();

                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<ProductPhaseDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }

                await transaction.CommitAsync();

                return Result<ProductPhaseDto>
                    .Success(ConvertToDto(phase));
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result<ProductPhaseDto>.Failure(
                    ex.Message,
                    Result.FailedReasonEnum.BusinnessLogic);
            }
        }

        public async Task<Result> DeleteAsync(int id)
        {
            var phase = await _repository.GetByIdAsync(id);

            if (phase == null)
            {
                return Result.Failure(
                    "No Product Phase exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var deleteResult = phase.Delete();

            if (deleteResult.IsFailure)
            {
                return Result.Failure(
                    deleteResult.Error!,
                    deleteResult.Reason);
            }

            await using var transaction =
                await _dbContext.BeginTransactionAsync();

            try
            {
                var relations =
                    await _phaseRepository.GetByPhaseIdAsync(id);

                _phaseRepository.DeleteRange(relations);

                _repository.Delete(phase);

                var savingResult =
                    await _dbContext.SaveChangesAsync();

                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }

                await transaction.CommitAsync();

                return Result.Success();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result.Failure(
                    ex.Message,
                    Result.FailedReasonEnum.BusinnessLogic);
            }
        }

        public async Task<Result<List<ProductPhaseDto>>> GetByProductAsync(int productId)
        {
            var phases =
                await _repository.GetByProductIdAsync(productId);

            return Result<List<ProductPhaseDto>>
                .Success(phases.Select(ConvertToDto).ToList());
        }

        private static ProductPhaseDto ConvertToDto(ProductPhase phase)
        {
            return new ProductPhaseDto
            {
                Id = phase.Id,
                ProductId = phase.ProductId,
                Name = phase.Name,
                Description = phase.Description,
                AnalysisTypeIds = phase.PhaseAnalysisTypes
                    .Select(x => x.AnalysisTypeId)
                    .ToList()
            };
        }
    }
}