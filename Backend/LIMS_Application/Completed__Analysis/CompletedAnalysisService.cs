using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Application.Completed__Analysis.Interfaces;
using LIMS_Application.Users.Interfaces;
using LIMS_Domain.Common;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Application.Completed__Analysis
{
    public class CompletedAnalysisService : ICompletedAnalysisService
    {
        private readonly ICurrentUserService _currentUser;
        private readonly IUserRepository _userRepository;
        private readonly ICompletedAnalysisRepository _repository;
        private readonly IDatabaseContext _dbContext;

        public CompletedAnalysisService(
            ICurrentUserService currentUser,
            ICompletedAnalysisRepository repository,
            IDatabaseContext dbContext,
            IUserRepository user)
        {
            _currentUser = currentUser;
            _repository = repository;
            _dbContext = dbContext;
            _userRepository = user;
        }
        public async Task<Result<CompletedAnalysisLookupDto>> GetLookupsAsync()
        {
            var lookups = await _repository.GetCompletedAnalysisLookupsAsync();

            return Result<CompletedAnalysisLookupDto>.Success(lookups);
        }

        Result ValidateRequest(CompletedAnalysisQueryRequestDto request)
        {
            if (request is null)
            {
                return Result.Failure(
                    "Request cannot be null.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.Page <= 0)
            {
                return Result.Failure(
                    "Page must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize <= 0)
            {
                return Result.Failure(
                    "PageSize must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.PageSize > 100)
            {
                return Result.Failure(
                    "PageSize cannot exceed 100.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.ProductId.HasValue &&
                request.ProductId.Value <= 0)
            {
                return Result.Failure(
                    "ProductId must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.AnalysisTypeId.HasValue &&
                request.AnalysisTypeId.Value <= 0)
            {
                return Result.Failure(
                    "AnalysisTypeId must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.LaboratoryId.HasValue &&
                request.LaboratoryId.Value <= 0)
            {
                return Result.Failure(
                    "LaboratoryId must be greater than zero.",
                    Result.FailedReasonEnum.Validation);
            }

            if (request.FromDate.HasValue &&
                request.ToDate.HasValue &&
                request.FromDate.Value > request.ToDate.Value)
            {
                return Result.Failure(
                    "FromDate cannot be greater than ToDate.",
                    Result.FailedReasonEnum.Validation);
            }


            return Result.Success();
        }

        public async Task<Result<CompletedAnalysesResponseDto>> GetCompletedAnalysesAsync( CompletedAnalysisQueryRequestDto request)
        {
            // ============================================================
            // 1. Validate request
            // ============================================================

            var validation = ValidateRequest(request);

            if (validation.IsFailure)
                return Result<CompletedAnalysesResponseDto>.Failure(validation.Error!, validation.Reason);


            if (!_currentUser.IsAuthenticated)
            {
                return Result<CompletedAnalysesResponseDto>.Failure( "User is not authenticated.", Result.FailedReasonEnum.Unauthorized);
            }


            var currentUser = await _userRepository.GetByPublicIdAsync( _currentUser.UserPublicId);

            if (currentUser is null)
            {
                return Result<CompletedAnalysesResponseDto>.Failure(
                    "User is not authenticated.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            // ============================================================
            // Verify laboratory association
            // ============================================================

            if (!currentUser.LaboratoryId.HasValue ||
                currentUser.Role != enUserRole.Laboratory ||
                currentUser.LaboratoryId.Value <= 0)
            { 
                return Result<CompletedAnalysesResponseDto>.Failure("Current user is not associated with a laboratory.", Result.FailedReasonEnum.Forbidden);
            }

            var laboratoryId = currentUser.LaboratoryId.Value;

            // ============================================================
            // 5. Get completed analyses
            //
            // The authenticated laboratory is always enforced.
            //
            // request.LaboratoryId is NOT used to change the laboratory
            // scope of the query.
            // ============================================================

            var completedAnalysis = await _repository.GetCompletedAnalysisAsync(
                    request.Page,
                    request.PageSize,
                    request.Search,
                    request.ProductId,
                    request.AnalysisTypeId,
                    laboratoryId,
                    request.Status,
                    request.FromDate,
                    request.ToDate,
                    request.SortField,
                    request.SortDirection);

            return Result<CompletedAnalysesResponseDto>.Success(
                completedAnalysis);
        }


        public async Task<Result<CompletedAnalysisReportDetailsDto>> GetDetailsAsync(string requestNumber)
        {

            if (string.IsNullOrWhiteSpace(requestNumber))
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    "Request number is required.",
                    Result.FailedReasonEnum.Validation);
            }

            requestNumber = requestNumber.Trim();

            if (!_currentUser.IsAuthenticated)
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    "User is not authenticated.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            var currentUser = await _userRepository.GetByPublicIdAsync( _currentUser.UserPublicId);

            if (currentUser is null)
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    "User is not authenticated.",
                    Result.FailedReasonEnum.Unauthorized);
            }

            // ============================================================
            // 4. Verify laboratory user
            // ============================================================

            if (!currentUser.LaboratoryId.HasValue ||
                currentUser.Role != enUserRole.Laboratory ||
                currentUser.LaboratoryId.Value <= 0)
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    "Current user is not associated with a laboratory.",
                    Result.FailedReasonEnum.Forbidden);
            }

            var laboratoryId = currentUser.LaboratoryId.Value;


            var isExist = await _repository.IsRequestExistAndBelongToLaboratoryAsync( requestNumber, laboratoryId);

            if (!isExist)
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    $"Request with Number: {requestNumber}, does not exist.",
                    Result.FailedReasonEnum.NotFound);
            }


            var details = await _repository.GetDetailsAsync(requestNumber, laboratoryId);

            if (details is null)
            {
                return Result<CompletedAnalysisReportDetailsDto>.Failure(
                    $"No completed analysis found with Request Number: {requestNumber}.",
                    Result.FailedReasonEnum.NotFound);
            }

            return Result<CompletedAnalysisReportDetailsDto>.Success(details);
        }





    }
}
