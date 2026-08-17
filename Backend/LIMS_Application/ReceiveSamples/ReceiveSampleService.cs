using LIMS_Application.Common.Interfaces;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.ReceiveSamples.Interfaces;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Domain.Common;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.ReceiveSamples
{
    public class ReceiveSampleService : IReceiveSampleService
    {
        private readonly ISampleRequestRepository _requestsRepository;
        private readonly IDatabaseContext _dbContext;
        private readonly ICurrentUserService _currentUser;

        public ReceiveSampleService(ISampleRequestRepository sampleRequestRepository, IDatabaseContext databaseContext,ICurrentUserService currentUserService)
        {
            _requestsRepository = sampleRequestRepository;
            _dbContext = databaseContext;
            _currentUser = currentUserService;
        }

        //==========================================================
        // GET RECEIVE SAMPLES
        //==========================================================

        public async Task<Result<ReceiveSamplesResponseDto>> GetReceiveSamplesAsync(ReceiveSamplesRequestDto request)
        {
            //==========================================================
            // VALIDATION
            //==========================================================

            if (request is null)
            {
                return Result<ReceiveSamplesResponseDto>.Failure("Request cannot be null.",Result.FailedReasonEnum.Validation);
            }

            if (request.Page <= 0)
            {
                return Result<ReceiveSamplesResponseDto>.Failure("Page must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize <= 0)
            {
                return Result<ReceiveSamplesResponseDto>.Failure("PageSize must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize > 100)
            {
                return Result<ReceiveSamplesResponseDto>.Failure("PageSize cannot exceed 100.", Result.FailedReasonEnum.Validation);
            }

            if (request.ProductId.HasValue && request.ProductId.Value <= 0)
            {
                return Result<ReceiveSamplesResponseDto>.Failure("ProductId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            //==========================================================
            // NORMALIZE SEARCH
            //==========================================================

            var search = string.IsNullOrWhiteSpace(request.Search) ? null : request.Search.Trim();

            //==========================================================
            // GET RECEIVE SAMPLES
            //==========================================================

            var result = await _requestsRepository.GetReceiveSamplesAsync(
                request.Page,
                request.PageSize,
                search,
                request.ProductId);

            //==========================================================
            // RETURN RESULT
            //==========================================================

            return Result<ReceiveSamplesResponseDto>.Success(result);
        }

        //==========================================================
        // PROCESS SAMPLE
        //==========================================================

        public async Task<Result<OperationResultDto>> ProcessSampleAsync(string requestNumber, ReceiveSampleActionRequestDto request)
        {
            if (request is null || string.IsNullOrWhiteSpace(requestNumber))
            {
                return Result<OperationResultDto>.Failure("Bad Request.",Result.FailedReasonEnum.Validation);
            }

            if (request.Status != enRequestStatus.Received && request.Status != enRequestStatus.Rejected)
            {
                return Result<OperationResultDto>.Failure("Invalid sample action. Only Received or Rejected is allowed.",Result.FailedReasonEnum.Validation);
            }

            if (request.Status == enRequestStatus.Rejected && string.IsNullOrWhiteSpace(request.Observation))
            {
                return Result<OperationResultDto>.Failure("An observation is required when rejecting a sample.",Result.FailedReasonEnum.Validation);
            }

            var user = await _currentUser.GetCurrentUserAsync();
            if (user is null)
                return Result<OperationResultDto>.Failure("No Authorized User", Result.FailedReasonEnum.Unauthorized);



            var sampleRequest = await _requestsRepository.GetByRequestNumberAsync(requestNumber);
            if (sampleRequest is null)
                 return Result<OperationResultDto>.Failure($"No Sample Request Found with Request Number: {requestNumber}.", Result.FailedReasonEnum.NotFound);

            if (user.Role != enUserRole.Laboratory || user.LaboratoryId <= 0)
                return Result<OperationResultDto>.Failure("You don't have access to this Sample Request", Result.FailedReasonEnum.Unauthorized);



            Result sampleRequestResult;
            if (request.Status == enRequestStatus.Rejected)
            {
                sampleRequestResult = sampleRequest.RejectSample(request.Observation,user.LaboratoryId.Value, user.Id); 
                if(sampleRequestResult.IsFailure)
                    return Result<OperationResultDto>.Failure(sampleRequestResult.Error!, sampleRequestResult.Reason);

            }
            else
            {
                sampleRequestResult = sampleRequest.ReceiveSample(request.Observation, user.LaboratoryId.Value);

                if (sampleRequestResult.IsFailure)
                    return Result<OperationResultDto>.Failure(sampleRequestResult.Error!, sampleRequestResult.Reason);

            }


            _requestsRepository.Update(sampleRequest);
            var result = await _dbContext.SaveChangesAsync();

            if (result.IsSuccess)
                return Result<OperationResultDto>.Success(new OperationResultDto { Success = true, Message = "Sample Proccessed Successfully." });
            else
                return Result<OperationResultDto>.Failure("Proccessing Sample Failed", Result.FailedReasonEnum.DbRestriction);

        }


    }
}