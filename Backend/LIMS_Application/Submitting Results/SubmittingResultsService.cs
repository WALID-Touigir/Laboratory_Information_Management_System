using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Application.Submitting_Results.DTOs;
using LIMS_Application.Submitting_Results.Interfaces;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Submitting_Results
{
    public class SubmittingResultsService : ISubmittingResultsService
    {
        readonly ISubmittingResultsRepository _repository;
        readonly IDatabaseContext _dbContext;
        readonly ISampleRequestRepository _sampleRequest;
        readonly IAnalysisParameterRepository _analysisParameter;
        readonly ICurrentUserService _currentUser;
        readonly IUserRepository _userRepository;
        public SubmittingResultsService(ISubmittingResultsRepository submittingResultsRepository,IDatabaseContext dbContext,
            ISampleRequestRepository sampleRequest, IAnalysisParameterRepository analysisParameter, ICurrentUserService currentUserService, IUserRepository userRepository)
        {
            _repository = submittingResultsRepository;
            _dbContext = dbContext;
            _sampleRequest = sampleRequest;
            _analysisParameter = analysisParameter;
            _currentUser    = currentUserService;
            _userRepository = userRepository;
        }
        public async Task<Result<QueueSearchResponseDto>> GetQueueAsync(QueueSearchRequestDto request)
        {
            if (request is null)
            {
                return Result<QueueSearchResponseDto>.Failure("Request cannot be null.", Result.FailedReasonEnum.Validation);
            }

            if (request.Page <= 0)
            {
                return Result<QueueSearchResponseDto>.Failure("Page must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize <= 0)
            {
                return Result<QueueSearchResponseDto>.Failure("PageSize must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize > 100)
            {
                return Result<QueueSearchResponseDto>.Failure("PageSize cannot exceed 100.", Result.FailedReasonEnum.Validation);
            }

            if (request.ProductId.HasValue && request.ProductId.Value <= 0)
            {
                return Result<QueueSearchResponseDto>.Failure("ProductId must be greater than zero.", Result.FailedReasonEnum.Validation);
            }

            var result = await _repository.GetQueueAsync(request.Page,request.PageSize,request.Search,request.ProductId,request.Priority);

            return Result<QueueSearchResponseDto>.Success(result);
        }

        public async Task<Result<WorksheetDto>> GetWorksheetAsync(string requestNumber)
        {
            if (string.IsNullOrWhiteSpace(requestNumber))
            {
                return Result<WorksheetDto>.Failure("Request number is required.", Result.FailedReasonEnum.Validation);
            }

            requestNumber = requestNumber.Trim();

            var worksheet = await _repository.GetWorksheetAsync(requestNumber);

            if (worksheet is null)
            {
                return Result<WorksheetDto>.Failure( $"No Sample Request Found with Request Number: {requestNumber}.", Result.FailedReasonEnum.NotFound);
            }

            return Result<WorksheetDto>.Success(worksheet);
        }

        public async Task<Result<OperationResultDto>> SubmitResultsAsync(string requestNumber, SubmitAnalysisResultsRequestDto request)
        {

            if (!_currentUser.IsAuthenticated)
            {
                return Result<OperationResultDto>.Failure("User is not authenticated.", Result.FailedReasonEnum.Unauthorized);
            }
            //********************
            var currentUser = await _userRepository.GetByPublicIdAsync(_currentUser.UserPublicId);

            if (currentUser is null)
            {
                return Result<OperationResultDto>.Failure( "User is not authenticated.", Result.FailedReasonEnum.Unauthorized);
            }

            if (!currentUser.LaboratoryId.HasValue ||
                currentUser.Role != enUserRole.Laboratory ||
                currentUser.LaboratoryId.Value <= 0)
            {
                return Result<OperationResultDto>.Failure("Current user is not associated with a laboratory.", Result.FailedReasonEnum.Forbidden);
            }


            var analystId = currentUser.Id;



            // ============================================================
            // Request Validation
            // ============================================================


            var validationResult = ValidateSubmitRequest(requestNumber, request);

            if (validationResult.IsFailure)
            {
                return Result<OperationResultDto>.Failure(validationResult.Error!, validationResult.Reason);
            }




            // ============================================================
            // Verify laboratory association
            // ============================================================
            requestNumber = requestNumber.Trim();

            // ============================================================
            // 2. Get sample request
            // ============================================================

            var sampleRequest = await _sampleRequest.GetByRequestNumberAsync(requestNumber);

            if (sampleRequest is null)
            {
                return Result<OperationResultDto>.Failure($"No Sample Request Found with Request Number: {requestNumber}.", Result.FailedReasonEnum.NotFound);
            }

            // ============================================================
            // 3. Get required analysis parameters
            // ============================================================

            var parameters = await _analysisParameter.GetParametersByAnalysisTypeIdAsync( sampleRequest.AnalysisTypeId);

            if (parameters.Count == 0)
            {
                return Result<OperationResultDto>.Failure("No analysis parameters are configured for this analysis type.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // 4. Validate submitted parameters
            //
            // This verifies that:
            // - Parameter IDs belong to this analysis
            // - Values are valid measurements
            //
            // IMPORTANT:
            // A value outside the reference range is NOT rejected.
            // It will be saved with IsValid = false.
            // ============================================================

            var parameterValidationResult = ValidateSubmittedParameters(request.Results, parameters);

            if (parameterValidationResult.IsFailure)
            {
                return Result<OperationResultDto>.Failure(parameterValidationResult.Error!, parameterValidationResult.Reason);
            }

            // ============================================================
            // 5. Get existing results
            //
            // Needed because results can be submitted progressively.
            // ============================================================

            var existingResults = await _repository.GetExistingResultsOfRequestAsync(requestNumber);

            // ============================================================
            // 6. Determine analysis progress
            //
            // Existing values + current values are considered together.
            // ============================================================

            var progress = DetermineAnalysisProgress( existingResults, request.Results, parameters);

            // ============================================================
            // 7. Apply domain status transition
            // ============================================================

            var statusResult = ApplyStatusTransition( sampleRequest, progress, analystId);

            if (statusResult.IsFailure)
            {
                return Result<OperationResultDto>.Failure( statusResult.Error!, statusResult.Reason);
            }

            // ============================================================
            // 8. Keep only parameters that actually contain a value
            //
            // Parameters with null ResultValue are simply ignored.
            // This allows partial submissions.
            // ============================================================

            var resultsToSave = request.Results
                .Where(x => x.ResultValue.HasValue)
                .ToList();

            // ============================================================
            // 9. Persist results + sample request status
            // ============================================================

            var saveResult = await _repository.SubmitResultsAsync(
                    sampleRequest,
                    resultsToSave,
                    parameters);

            if (saveResult.IsFailure)
            {
                return Result<OperationResultDto>.Failure(
                    saveResult.Error!,
                    saveResult.Reason);
            }

            // ============================================================
            // 10. Response
            // ============================================================

            return Result<OperationResultDto>.Success(
                new OperationResultDto
                {
                    Success = true,
                    Message = BuildSuccessMessage(progress)
                });
        }

        private static Result ValidateSubmitRequest(string requestNumber, SubmitAnalysisResultsRequestDto request)
        {
            if (string.IsNullOrWhiteSpace(requestNumber))
            {
                return Result.Failure(
                    "Request number is required.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request is null)
            {
                return Result.Failure(
                    "Request cannot be null.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.Results is null ||
                request.Results.Count == 0)
            {
                return Result.Failure(
                    "At least one analysis result is required.",
                    Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Prevent duplicate parameters
            // ============================================================

            var hasDuplicates = request.Results
                .GroupBy(x => x.ParameterId)
                .Any(x => x.Count() > 1);

            if (hasDuplicates)
            {
                return Result.Failure(
                    "The same analysis parameter cannot be submitted more than once.",
                    Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // Validate parameter IDs
            // ============================================================

            if (request.Results.Any(x => x.ParameterId <= 0))
            {
                return Result.Failure(
                    "ParameterId must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            return Result.Success();
        }

        private static Result ValidateSubmittedParameters(List<ParameterResultDto> submittedResults, List<AnalysisParameter> parameters)
        {
            var parametersById = parameters.ToDictionary(x => x.Id);

            // ============================================================
            // Validate that submitted parameters belong to this analysis
            // ============================================================

            var invalidParameterIds = submittedResults
                .Where(x => !parametersById.ContainsKey(x.ParameterId))
                .Select(x => x.ParameterId)
                .ToList();

            if (invalidParameterIds.Count > 0)
            {
                return Result.Failure("One or more submitted parameters do not belong to this analysis.", Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // No range validation here.
            //
            // The laboratory measurement must be recorded even when
            // it is outside the reference range.
            //
            // IsValid will be calculated when the result is persisted.
            // ============================================================

            return Result.Success();
        }

        private enum AnalysisProgress
        {
            NoValues,
            InProgress,
            Completed
        }

        private static AnalysisProgress DetermineAnalysisProgress(
            List<AnalysisResult> existingResults,
            List<ParameterResultDto> submittedResults,
            List<AnalysisParameter> parameters)
        {
            // ============================================================
            // Parameters that already have values in the database
            // ============================================================

            var existingParameterIds = existingResults
                .Where(x => x.MeasuredValue.HasValue)
                .Select(x => x.AnalysisParameterId)
                .ToHashSet();

            // ============================================================
            // Parameters that have values in the current submission
            // ============================================================

            var submittedParameterIds = submittedResults
                .Where(x => x.ResultValue.HasValue)
                .Select(x => x.ParameterId)
                .ToHashSet();

            // ============================================================
            // Combine previous + current values
            //
            // A parameter is considered completed when:
            // - it already has a value in DB
            // OR
            // - it receives a value now
            // ============================================================

            var completedParameterIds =
                existingParameterIds
                    .Union(submittedParameterIds)
                    .ToHashSet();

            // ============================================================
            // No values at all
            // ============================================================

            if (completedParameterIds.Count == 0)
            {
                return AnalysisProgress.NoValues;
            }

            // ============================================================
            // Check whether every required parameter has a value
            // ============================================================

            var requiredParameterIds = parameters
                .Select(x => x.Id)
                .ToHashSet();

            var hasAllValues =
                requiredParameterIds.All(
                    id => completedParameterIds.Contains(id));

            return hasAllValues
                ? AnalysisProgress.Completed
                : AnalysisProgress.InProgress;
        }


        private static Result ApplyStatusTransition(SampleRequest sampleRequest,AnalysisProgress progress,int AnalystId)
        {
            return progress switch
            {
                AnalysisProgress.NoValues => sampleRequest.KeepAsReceived(),

                AnalysisProgress.InProgress => sampleRequest.MarkInProgress(AnalystId),

                AnalysisProgress.Completed => sampleRequest.Complete(AnalystId),

                _ =>
                    Result.Failure( "Invalid analysis progress.", Result.FailedReasonEnum.Validation)
            };
        }


        private static string BuildSuccessMessage(AnalysisProgress progress)
        {
            return progress switch
            {
                AnalysisProgress.NoValues =>
                    "No analysis values were provided.",

                AnalysisProgress.InProgress =>
                    "Results saved successfully. Analysis is still in progress.",

                AnalysisProgress.Completed =>
                    "Analysis completed successfully.",

                _ =>
                    "Results processed successfully."
            };
        }

    }
}
