using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Application.Products.Interfaces;
using LIMS_Application.Sample__Request.Interfaces;
using LIMS_Application.Sample__Requests.DTOs;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities.Operational;
using LIMS_Domain.Entities.Security;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Sample__Request
{
    public class SampleRequestService : ISampleRequestService
    {
        private readonly ISampleRequestRepository _repository;
        private readonly IProductRepository _productRepository;
        private readonly IProductPhaseRepository _phaseRepository;
        private readonly IAnalysisTypeRepository _analysisTypeRepository;
        private readonly ICollectionPointRepository _collectionPointRepository;
        private readonly IDatabaseContext _dbContext;
        private readonly ICurrentUserService _currentUserService;

        public SampleRequestService(
            ISampleRequestRepository repository,
            IProductRepository productRepository,
            IProductPhaseRepository phaseRepository,
            IAnalysisTypeRepository analysisTypeRepository,
            ICollectionPointRepository collectionPointRepository,
            IDatabaseContext dbContext,
            ICurrentUserService currentUserService)
        {
            _repository = repository;
            _productRepository = productRepository;
            _phaseRepository = phaseRepository;
            _analysisTypeRepository = analysisTypeRepository;
            _collectionPointRepository = collectionPointRepository;
            _dbContext = dbContext;
            _currentUserService = currentUserService;
            

        }

        public async Task<Result<SampleRequestDto>> GetRequestByNumber(string requestNumber)
        {
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<SampleRequestDto>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);

            var request = await _repository.GetByRequestNumberAsync(requestNumber);
            if (request == null)
                return Result<SampleRequestDto>.Failure("No Sample Request Found", Result.FailedReasonEnum.NotFound);

            var isAdmin = user.Role == enUserRole.Administrator;
            var isRequester = request.RequesterId == user.Id;

            // its null if its not assigned yet to a laboratory, therefore All Analysts are allowed to get it.
            var isLaboratory = request.LaboratoryId == null ? true : request.LaboratoryId == user.Id;

            if (!isAdmin && !isRequester && !isLaboratory)
            {
                return Result<SampleRequestDto>.Failure("You don't have access to this Sample Request.",Result.FailedReasonEnum.Forbidden);
            }

            return Result<SampleRequestDto>.Success(ConvertToDto(request));
        }
        public async Task<Result<List<SampleRequestDto>>> GetMyRequests()
        {
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<List<SampleRequestDto>>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);


            var requests = await _repository.GetAllByRequesterIdAsync(user.Id);

            return Result<List<SampleRequestDto>>.Success(requests.Select(ConvertToDto).ToList());
        }

        public async Task<Result<List<SampleRequestDto>>> GetAllAsync()
        {
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<List<SampleRequestDto>>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);
            if (user.Role != enUserRole.Administrator)
                return Result<List<SampleRequestDto>>.Failure("You dont Have access to this Data.", Result.FailedReasonEnum.Forbidden);

            var requests = await _repository.GetAllRequestsAsync();

            if( requests == null)
                return Result<List<SampleRequestDto>>.Failure("No Data Found, Due To Internal Error", Result.FailedReasonEnum.DbRestriction);

            var requestDtos = requests
                .Select(ConvertToDto)
                .ToList();

            return Result<List<SampleRequestDto>>.Success(requestDtos);

        }

        public async Task<Result<SampleRequestDto>> CreateAsync(CreateSampleRequest request)
        {
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<SampleRequestDto>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);

            if (user.Role != enUserRole.Requester)
                return Result<SampleRequestDto>.Failure("You are not allowed to access this Sample Request.", Result.FailedReasonEnum.Forbidden);

            var requesterId = user.Id;

            if (await _productRepository.GetByIdAsync(request.ProductId) == null)
            {
                return Result<SampleRequestDto>.Failure("Product does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _phaseRepository.GetByIdAsync(request.ProductPhaseId) == null)
            {
                return Result<SampleRequestDto>.Failure("Product Phase does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _analysisTypeRepository.GetByIdAsync(request.AnalysisTypeId) == null)
            {
                return Result<SampleRequestDto>.Failure("Analysis Type does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _collectionPointRepository.GetByIdAsync(request.CollectionPointId) == null)
            {
                return Result<SampleRequestDto>.Failure("Collection Point does not exist.",Result.FailedReasonEnum.NotFound);
            }

            var createResult = SampleRequest.Create(
                requesterId,
                request.ProductId,
                request.ProductPhaseId,
                request.AnalysisTypeId,
                request.CollectionPointId,
                request.Priority,
                request.Notes);

            if (createResult.IsFailure)
                return Result<SampleRequestDto>.Failure(createResult.Error!,createResult.Reason);
            

            await _repository.AddAsync(createResult.Value!);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result<SampleRequestDto>.Failure(saveResult.Error!,saveResult.Reason);
            }

            return Result<SampleRequestDto>.Success(ConvertToDto(createResult.Value!));
        }

        public async Task<Result<SampleRequestDto>> UpdateAsync(string requestNumber, UpdateSampleRequest request)
        {
            var sampleRequest = await _repository.GetByRequestNumberAsync(requestNumber);

            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<SampleRequestDto>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);

            var requesterId = user.Id;

            if (sampleRequest == null)
            {
                return Result<SampleRequestDto>.Failure("Sample Request not found.",Result.FailedReasonEnum.NotFound);
            }

            if (sampleRequest.RequesterId != requesterId)
            {
                return Result<SampleRequestDto>.Failure("You are not allowed to modify this Sample Request.", Result.FailedReasonEnum.Forbidden);
            }

          

            if (await _productRepository.GetByIdAsync(request.ProductId) == null)
            {
                return Result<SampleRequestDto>.Failure("Product does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _phaseRepository.GetByIdAsync(request.ProductPhaseId) == null)
            {
                return Result<SampleRequestDto>.Failure("Product Phase does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _analysisTypeRepository.GetByIdAsync(request.AnalysisTypeId) == null)
            {
                return Result<SampleRequestDto>.Failure("Analysis Type does not exist.",Result.FailedReasonEnum.NotFound);
            }

            if (await _collectionPointRepository.GetByIdAsync(request.CollectionPointId) == null)
            {
                return Result<SampleRequestDto>.Failure("Collection Point does not exist.",Result.FailedReasonEnum.NotFound);
            }

            var updateResult = sampleRequest.Update(
                request.ProductId,
                request.ProductPhaseId,
                request.AnalysisTypeId,
                request.CollectionPointId,
                request.Priority,
                request.Notes);

            if (updateResult.IsFailure)
                return Result<SampleRequestDto>.Failure(updateResult.Error!,updateResult.Reason);
            

            _repository.Update(sampleRequest);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result<SampleRequestDto>.Failure(saveResult.Error!,saveResult.Reason);
            }

            return Result<SampleRequestDto>.Success(ConvertToDto(sampleRequest));
        }

        public async Task<Result> DeleteAsync(string requestNumber)
        {
            var user = await _currentUserService.GetCurrentUserAsync();
            if (user == null)
                return Result<SampleRequestDto>.Failure("No Data Found, Due To Unauthorized User", Result.FailedReasonEnum.Unauthorized);

            

            var sampleRequest = await _repository.GetByRequestNumberAsync(requestNumber);

            if (sampleRequest == null)
            {
                return Result.Failure("Sample Request not found.",Result.FailedReasonEnum.NotFound);
            }

            var isAdmin = user.Role == enUserRole.Administrator;
            var isOwnerRequester = sampleRequest.RequesterId == user.Id;

            if (!isAdmin && !isOwnerRequester)
            {
                return Result<SampleRequestDto>.Failure("You don't have access to this Sample Request.", Result.FailedReasonEnum.Forbidden);
            }


            var deleteResult = sampleRequest.Delete();

            if (deleteResult.IsFailure)
                return Result.Failure(deleteResult.Error!,deleteResult.Reason);
            

            _repository.Delete(sampleRequest);

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result.Failure(saveResult.Error!,saveResult.Reason);
            }

            return Result.Success();
        }

        private SampleRequestDto ConvertToDto(SampleRequest request)
        {
            return new SampleRequestDto
            {
                Id = request.RequestNumber,

                ProductId = request.ProductId,
                ProductName = request.Product.Name,

                ProductPhaseId = request.ProductPhaseId,
                ProductPhaseName = request.ProductPhase.Name,

                AnalysisTypeId = request.AnalysisTypeId,
                AnalysisTypeName = request.AnalysisType.Name,

                CollectionPointId = request.CollectionPointId!.Value,
                CollectionPointName = request.CollectionPoint!.Name,

                Priority = request.Priority,
                Status = request.Status,
                RequestDate = request.RequestDate,
                Notes = request.Notes,

                RequesterId = request.Requester.PublicId
            };
        }
    }
}