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


        public AnalysisTypeService(IAnalysisTypeRepository repository,IPhaseAnalysisTypeRepository phaseRepository,IDatabaseContext databaseContext, ICurrentUserService currentUser, IUserRepository userService)
        {
            _repository = repository;
            _phaseRepository = phaseRepository;
            _dbContext = databaseContext;
            _currentUser = currentUser;
            _userService = userService;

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



        public async Task<Result<List<AnalysisTypeDto>>> GetAllAsync()
        {
            var analysisTypes = await _repository.GetAllAsync();

            return Result<List<AnalysisTypeDto>>
                .Success(
                    analysisTypes
                    .Select(ConvertToDto)
                    .ToList()
                );
        }



        public async Task<Result<AnalysisTypeDto>> GetByIdAsync(int id)
        {
            var analysisType = await _repository.GetByIdAsync(id);


            if (analysisType == null)
            {
                return Result<AnalysisTypeDto>.Failure(
                    "No Analysis Type exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }


            return Result<AnalysisTypeDto>
                .Success(ConvertToDto(analysisType));
        }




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
        }




        public async Task<Result<AnalysisTypeDto>> UpdateAsync(int id, UpdateAnalysisTypeRequest request)
        {

            var analysisType =
                await _repository.GetByIdAsync(id);



            if (analysisType == null)
            {
                return Result<AnalysisTypeDto>.Failure(
                    "No Analysis Type exists with this Id.",
                    Result.FailedReasonEnum.NotFound);
            }

            var currentUser = await _userService.GetByPublicIdAsync(_currentUser.UserPublicId);


            var updateResult = analysisType.Update(
                request.Name,
                request.Description, currentUser.Id);



            if (updateResult.IsFailure)
            {
                return Result<AnalysisTypeDto>.Failure(
                    updateResult.Error!,
                    updateResult.Reason);
            }




            await using var transaction =await _dbContext.BeginTransactionAsync();



            try
            {

                var oldRelations =
                    await _phaseRepository
                    .GetByAnalysisTypeIdAsync(id);



                _phaseRepository.DeleteRange(oldRelations);



                foreach (var phaseId in request.PhaseIds.Distinct())
                {
                    await _phaseRepository.AddAsync(
                        new PhaseAnalysisType
                        {
                            AnalysisTypeId = id,
                            ProductPhaseId = phaseId
                        });
                }



                _repository.Update(analysisType);



                var savingResult =
                    await _dbContext.SaveChangesAsync();



                if (savingResult.IsFailure)
                {
                    await transaction.RollbackAsync();

                    return Result<AnalysisTypeDto>.Failure(
                        savingResult.Error!,
                        savingResult.Reason);
                }



                await transaction.CommitAsync();



                return Result<AnalysisTypeDto>
                    .Success(ConvertToDto(analysisType));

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





        public async Task<Result<List<AnalysisTypeDto>>> GetByPhaseAsync(
            int phaseId)
        {

            var relations =
                await _phaseRepository.GetByPhaseIdAsync(phaseId);



            var result = relations
                .Select(x => ConvertToDto(x.AnalysisType))
                .ToList();



            return Result<List<AnalysisTypeDto>>
                .Success(result);
        }





        private static AnalysisTypeDto ConvertToDto(
            AnalysisType analysisType)
        {
            return new AnalysisTypeDto
            {
                Id = analysisType.Id,

                Name = analysisType.Name,

                Description = analysisType.Description,

                CreatedAt = analysisType.CreatedAt,

                PhaseIds = analysisType.PhaseAnalysisTypes
                    .Select(x => x.ProductPhaseId)
                    .ToList()
            };
        }
    }
}