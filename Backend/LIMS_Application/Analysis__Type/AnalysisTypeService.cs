using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Application.Analysis__Type.DTOs;
using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Application.AnalysisTypes.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Phase__AnalysisType.Interfaces;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Security;

namespace LIMS_Application.Analysis__Type
{
    public class AnalysisTypeService : IAnalysisTypeService
    {
        private readonly IAnalysisTypeRepository _repository;
        private readonly IPhaseAnalysisTypeRepository _phaseRepository;
        private readonly IDatabaseContext _dbContext;
        private readonly ICurrentUserService _currentUser;
        private readonly IUserRepository _userService;
        private readonly IAnalysisParameterRepository _analysisParameterRepository;


        public AnalysisTypeService(IAnalysisTypeRepository repository,
            IPhaseAnalysisTypeRepository phaseRepository,
            IDatabaseContext databaseContext, ICurrentUserService currentUser,
            IUserRepository userService, IAnalysisParameterRepository analysisParameterRepository)
        {
            _repository = repository;
            _phaseRepository = phaseRepository;
            _dbContext = databaseContext;
            _currentUser = currentUser;
            _userService = userService;
            _analysisParameterRepository =  analysisParameterRepository;
        }



        public async Task<Result<List<AnalysisTypeCatalogDto>>> GetAllAnalysisCatalogAsync()
        {
            var analysisTypes = await _repository.GetAllAsync();

            var result = analysisTypes
                .Select(x => new AnalysisTypeCatalogDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToList();

            return Result<List<AnalysisTypeCatalogDto>>.Success(result);
        }



        public async Task<Result<List<AnalysisTypeDto>>> GetAllWithParametersAsync()
        {
            var analysisTypes = await _repository.GetAllWithParametersAsync();

            return Result<List<AnalysisTypeDto>>.Success(analysisTypes); 
        }



        public async Task<Result<AnalysisTypeDto>> GetByIdWithParametersAsync(int id)
        {
            var analysisType = await _repository.GetByIdWithParametersAsync(id);


            if (analysisType == null)
            {
                return Result<AnalysisTypeDto>.Failure("No Analysis Type exists with this Id.",Result.FailedReasonEnum.NotFound);
            }

            return Result<AnalysisTypeDto>.Success(analysisType);
        }


        /*

        public async Task<Result<AnalysisTypeDto>> CreateAsync(CreateAnalysisTypeRequest request)
        {

            if (await _repository.ExistsByNameAsync(request.Name))
            {
                return Result<AnalysisTypeDto>.Failure("An Analysis Type with this name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            var currentUser = await _userService.GetByPublicIdAsync(_currentUser.UserPublicId);

            var createResult = AnalysisType.Create(request.Name, request.Description, currentUser.Id);



            if (createResult.IsFailure)
            {
                return Result<AnalysisTypeDto>.Failure(
                    createResult.Error!,
                    createResult.Reason);
            }



            await using var transaction = await _dbContext.BeginTransactionAsync();


            try
            {
                var analysisType = createResult.Value!;


                await _repository.AddAsync(analysisType);



                foreach (var phaseId in request.PhaseIds.Distinct())
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            AnalysisType = analysisType,
                            ProductPhaseId = phaseId
                        });
                }



                var savingResult = await _dbContext.SaveChangesAsync();



                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<AnalysisTypeDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }



                await transaction.CommitAsync();



                return Result<AnalysisTypeDto>.Success(ConvertToDto(analysisType));

            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result<AnalysisTypeDto>.Failure(ex.Message,Result.FailedReasonEnum.BusinnessLogic);
            }
        }*/

        public async Task<Result<AnalysisTypeDto>> CreateAsync(CreateAnalysisTypeRequest request)
        {
            // ============================================================
            // 1. Check duplicate Analysis Type name
            // ============================================================

            if (await _repository.ExistsByNameAsync(request.Name))
            {
                return Result<AnalysisTypeDto>.Failure(
                    "An Analysis Type with this name already exists.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            // ============================================================
            // 2. Get current user
            // ============================================================

            var currentUser =
                await _userService.GetByPublicIdAsync(
                    _currentUser.UserPublicId);

            if (currentUser is null)
            {
                return Result<AnalysisTypeDto>.Failure(
                    "Current user was not found.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            // ============================================================
            // 3. Prepare IDs
            // ============================================================

            var phaseIds = request.PhaseIds
                .Distinct()
                .ToList();

            var parameterIds = request.ParameterIds
                .Distinct()
                .ToList();

            // ============================================================
            // 4. Validate parameters
            // ============================================================

            var parameters = await _analysisParameterRepository.GetParametersByIdsAsync(parameterIds);

            var existingParameterIds = parameters
                .Select(x => x.Id)
                .ToHashSet();

            var missingParameterIds = parameterIds
                .Where(id => !existingParameterIds.Contains(id))
                .ToList();

            if (missingParameterIds.Count > 0)
            {
                return Result<AnalysisTypeDto>.Failure(
                    $"The following Analysis Parameter IDs do not exist: " +
                    $"{string.Join(", ", missingParameterIds)}.",
                    Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // 5. Validate that parameters are not already assigned
            // ============================================================

            var alreadyAssignedParameters = parameters
                .Where(x => x.AnalysisTypeId > 0)
                .ToList();

            if (alreadyAssignedParameters.Count > 0)
            {
                return Result<AnalysisTypeDto>.Failure(
                    $"The following Analysis Parameters are already assigned " +
                    $"to an Analysis Type: " +
                    $"{string.Join(", ", alreadyAssignedParameters.Select(x => x.Id))}.",
                    Result.FailedReasonEnum.BusinnessLogic);
            }

            // ============================================================
            // 6. Create Analysis Type
            // ============================================================

            var createResult = AnalysisType.Create(
                request.Name,
                request.Description,
                currentUser.Id);

            if (createResult.IsFailure)
            {
                return Result<AnalysisTypeDto>.Failure(
                    createResult.Error!,
                    createResult.Reason);
            }

            // ============================================================
            // 7. Begin transaction
            // ============================================================

            await using var transaction =
                await _dbContext.BeginTransactionAsync();

            try
            {
                var analysisType = createResult.Value!;

                // ========================================================
                // 8. Add Analysis Type
                // ========================================================

                await _repository.AddAsync(analysisType);

                // ========================================================
                // 9. Add Phase relationships
                // ========================================================

                foreach (var phaseId in phaseIds)
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            AnalysisType = analysisType,
                            ProductPhaseId = phaseId
                        });
                }

                // ========================================================
                // 10. Assign existing parameters
                // ========================================================

                foreach (var parameter in parameters)
                {
                    parameter.AnalysisType = analysisType;
                }

                // ========================================================
                // 11. Save everything
                // ========================================================

                var savingResult =
                    await _dbContext.SaveChangesAsync();

                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<AnalysisTypeDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }

                // ========================================================
                // 12. Commit
                // ========================================================

                await transaction.CommitAsync();

                // ========================================================
                // 13. Get final DTO
                // ========================================================

                var result =
                    await _repository.GetByIdWithParametersAsync(
                        analysisType.Id);

                if (result is null)
                {
                    return Result<AnalysisTypeDto>.Failure(
                        "Analysis Type was created but could not be retrieved.",
                        Result.FailedReasonEnum.DbRestriction);
                }

                return Result<AnalysisTypeDto>.Success(result);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result<AnalysisTypeDto>.Failure(
                    ex.Message,
                    Result.FailedReasonEnum.BusinnessLogic);
            }
        }



        public async Task<Result<AnalysisTypeDto>> UpdateAsync(int id, UpdateAnalysisTypeRequest request)
        {
            // ============================================================
            // 1. Get Analysis Type
            // ============================================================

            var analysisType = await _repository.GetByIdAsync(id);

            if (analysisType is null)
            {
                return Result<AnalysisTypeDto>.Failure(
                    "No Analysis Type exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            // ============================================================
            // 2. Get current user
            // ============================================================

            var currentUser =
                await _userService.GetByPublicIdAsync(
                    _currentUser.UserPublicId);

            if (currentUser is null)
            {
                return Result<AnalysisTypeDto>.Failure(
                    "Current user was not found.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            // ============================================================
            // 3. Validate / normalize IDs
            // ============================================================

            var phaseIds = request.PhaseIds
                .Distinct()
                .ToList();

            var parameterIds = request.ParameterIds
                .Distinct()
                .ToList();

            // ============================================================
            // 4. Get selected parameters
            // ============================================================

            var parameters = await _analysisParameterRepository.GetParametersByIdsAsync(parameterIds);

            var existingParameterIds = parameters
                .Select(x => x.Id)
                .ToHashSet();

            // Check that all submitted parameter IDs exist

            var missingParameterIds = parameterIds
                .Where(x => !existingParameterIds.Contains(x))
                .ToList();

            if (missingParameterIds.Count > 0)
            {
                return Result<AnalysisTypeDto>.Failure(
                    $"The following Analysis Parameter IDs do not exist: " +
                    $"{string.Join(", ", missingParameterIds)}.",
                    Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // 5. Update Analysis Type itself
            // ============================================================

            var updateResult = analysisType.Update(
                request.Name,
                request.Description,
                currentUser.Id);

            if (updateResult.IsFailure)
            {
                return Result<AnalysisTypeDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);
            }

            // ============================================================
            // 6. Begin transaction
            // ============================================================

            await using var transaction =
                await _dbContext.BeginTransactionAsync();

            try
            {
                // ========================================================
                // 7. Replace Phase relationships
                // ========================================================

                var oldRelations =
                    await _phaseRepository
                        .GetByAnalysisTypeIdAsync(id);

                _phaseRepository.DeleteRange(oldRelations);

                foreach (var phaseId in phaseIds)
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            AnalysisTypeId = id,
                            ProductPhaseId = phaseId
                        });
                }

                // ========================================================
                // 8. Replace Parameter assignments
                // ========================================================

                // First remove this Analysis Type from its
                // currently assigned parameters.

                var currentParameters = await _analysisParameterRepository.GetParametersByAnalysisTypeIdAsync(id);

                foreach (var parameter in currentParameters)
                {
                    parameter.AnalysisTypeId = null;
                }

                // Then assign the selected parameters
                foreach (var parameter in parameters)
                {
                    parameter.AnalysisTypeId = id;
                }

                // ========================================================
                // 9. Update Analysis Type
                // ========================================================

                _repository.Update(analysisType);

                // ========================================================
                // 10. Save everything together
                // ========================================================

                var savingResult =
                    await _dbContext.SaveChangesAsync();

                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<AnalysisTypeDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }

                // ========================================================
                // 11. Commit
                // ========================================================

                await transaction.CommitAsync();

                // ========================================================
                // 12. Return updated DTO
                // ========================================================

                var updated =
                    await _repository.GetByIdWithParametersAsync(id);

                if (updated is null)
                {
                    return Result<AnalysisTypeDto>.Failure(
                        "Analysis Type was updated but could not be retrieved.",
                        Result.FailedReasonEnum.DbRestriction);
                }

                return Result<AnalysisTypeDto>.Success(updated);
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();

                return Result<AnalysisTypeDto>.Failure(
                    ex.Message,
                    Result.FailedReasonEnum.BusinnessLogic);
            }
        }


        public async Task<Result> DeleteAsync(int id)
        {

            var analysisType =await _repository.GetByIdAsync(id);



            if (analysisType == null)
            {
                return Result.Failure(
                    "No Analysis Type exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }



            var deleteResult = analysisType.Delete();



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
                    await _phaseRepository
                    .GetByAnalysisTypeIdAsync(id);



                _phaseRepository.DeleteRange(relations);



                _repository.Delete(analysisType);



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





        public async Task<Result<List<AnalysisTypeDto>>> GetByPhaseAsync(int phaseId)
        {

            var result = await _phaseRepository.GetAnalysisTypeByPhaseIdAsync(phaseId);

            return Result<List<AnalysisTypeDto>>.Success(result);
        }

    }
}