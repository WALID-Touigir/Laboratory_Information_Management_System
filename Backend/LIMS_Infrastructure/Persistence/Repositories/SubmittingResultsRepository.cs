using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Submitting_Results.DTOs;
using LIMS_Application.Submitting_Results.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class SubmittingResultsRepository : ISubmittingResultsRepository
    {
        private readonly ApplicationDbContext _context;
        readonly IDatabaseContext _dbContext;
        public SubmittingResultsRepository(ApplicationDbContext context, IDatabaseContext dbContext)
        {
            _context = context;
            _dbContext = dbContext;
        }

        public async Task<QueueSearchResponseDto> GetQueueAsync(int page, int pageSize, string? search,int? productId,enRequestPriority? priority)
        {
            var query = _context.SampleRequests
                .AsNoTracking()
                .Where(x => x.Status == enRequestStatus.Received || x.Status == enRequestStatus.InProgress);

            // Search
            if (!string.IsNullOrWhiteSpace(search))
            {
                var searchValue = search.Trim();

                query = query.Where(x =>
                    x.RequestNumber.Contains(searchValue) ||
                    x.Product.Name.Contains(searchValue) ||
                    x.ProductPhase.Name.Contains(searchValue) ||
                    x.AnalysisType.Name.Contains(searchValue));
            }

            // Product filter
            if (productId.HasValue)
            {
                query = query.Where(x => x.ProductId == productId.Value);
            }

            // Priority filter
            if (priority.HasValue)
            {
                query = query.Where(x => x.Priority == priority.Value);
            }

            // Total records
            var totalRecords = await query.CountAsync();

            // Pagination
            var totalPages = totalRecords == 0 ? 0 : (int)Math.Ceiling( totalRecords / (double)pageSize);

            var samples = await query
                .OrderByDescending(x => x.RequestDate)
                .ThenByDescending(x => x.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new QueueSearchItemDto
                {
                    RequestId = x.RequestNumber,

                    ProductName = x.Product.Name,

                    ProductPhaseName = x.ProductPhase.Name,

                    AnalysisTypeName = x.AnalysisType.Name,

                    Priority = x.Priority,

                    RequestDate = x.RequestDate
                })
                .ToListAsync();

            return new QueueSearchResponseDto
            {
                Samples = samples,

                Pagination = new PaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalPages = totalPages,
                    TotalRecords = totalRecords
                }
            };
        }

        public async Task<WorksheetDto?> GetWorksheetAsync(string requestNumber)
        {
            var worksheet = await _context.SampleRequests
                .AsNoTracking()
                .Where(x => x.RequestNumber == requestNumber)
                .Select(x => new WorksheetDto
                {
                    Header = new WorksheetHeaderDto
                    {
                        RequestId = x.RequestNumber,

                        ProductName = x.Product.Name,

                        ProductPhaseName = x.ProductPhase.Name,

                        AnalysisTypeName = x.AnalysisType.Name,

                        CollectionPointName = x.CollectionPoint.Name,

                        Priority = x.Priority,

                        RequestDate = x.RequestDate
                    },

                    Parameters = x.AnalysisType.AnalysisParameters
                        .OrderBy(p => p.DisplayOrder)
                        .Select(p => new WorksheetParameterDto
                        {
                            ParameterId = p.Id,

                            ParameterName = p.Name,

                            Unit = p.MeasurementUnit.Symbol,

                            MinimumValue = p.MinimumValue.Value,

                            MaximumValue = p.MaximumValue.Value,

                            ResultValue = x.AnalysisResults
                                .Where(r => r.AnalysisParameterId == p.Id)
                                .Select(r => (decimal?)r.MeasuredValue)
                                .FirstOrDefault()
                        })
                        .ToList()
                })
                .FirstOrDefaultAsync();

            return worksheet;
        }


        public async Task<List<AnalysisResult>> GetExistingResultsOfRequestAsync( string requestNumber)
        {
            return await _context.AnalysisResults
                .AsNoTracking()
                .Where(x => x.SampleRequest.RequestNumber == requestNumber)
                .ToListAsync();
        }



        public async Task<Result> SubmitResultsAsync(SampleRequest sampleRequest, List<ParameterResultDto> results, List<AnalysisParameter> parameters)
        {
            // ============================================================
            // 1. Basic validation
            // ============================================================

            if (sampleRequest is null)
            {
                return Result.Failure("Sample request cannot be null.", Result.FailedReasonEnum.Validation);
            }

            if (results is null || results.Count == 0)
            {
                return Result.Failure(
                    "No analysis results were provided.",
                    Result.FailedReasonEnum.Validation);
            }

            if (parameters is null || parameters.Count == 0)
            {
                return Result.Failure(
                    "Analysis parameters cannot be empty.",
                    Result.FailedReasonEnum.Validation);
            }

            // ============================================================
            // 2. Build parameter dictionary
            // ============================================================

            var parametersById = parameters.ToDictionary(x => x.Id);

            // ============================================================
            // 3. Validate that every submitted parameter belongs  to this analysis
            // ============================================================

            foreach (var result in results)
            {
                if (!parametersById.ContainsKey(result.ParameterId))
                {
                    return Result.Failure(
                        $"Parameter with ID {result.ParameterId} does not belong to this analysis.",
                        Result.FailedReasonEnum.Validation);
                }
            }

            // ============================================================
            // 4. Get existing AnalysisResults
            //
            // We need this because the laboratory can submit results
            // progressively.
            // ============================================================

            var existingResults = await _context.AnalysisResults
                .Where(x =>
                    x.SampleRequestId == sampleRequest.Id &&
                    results.Select(r => r.ParameterId)
                           .Contains(x.AnalysisParameterId))
                .ToListAsync();

            // ============================================================
            // 5. Process each submitted result
            // ============================================================

            foreach (var submittedResult in results)
            {
                // --------------------------------------------------------
                // Defensive check
                //
                // The service normally removes null values before calling
                // this repository.
                // --------------------------------------------------------

                if (!submittedResult.ResultValue.HasValue)
                    continue;

                var parameter =
                    parametersById[submittedResult.ParameterId];

                var measuredValue =
                    submittedResult.ResultValue.Value;

                // --------------------------------------------------------
                // Determine whether the actual measurement is valid
                //
                // IMPORTANT:
                // An invalid measurement is STILL saved.
                // --------------------------------------------------------

                var isValid =
                    measuredValue >= parameter.MinimumValue &&
                    measuredValue <= parameter.MaximumValue;

                // --------------------------------------------------------
                // Check whether this parameter already has a result
                // --------------------------------------------------------

                var existingResult = existingResults
                    .FirstOrDefault(x =>
                        x.AnalysisParameterId ==
                        submittedResult.ParameterId);

                if (existingResult is not null)
                {
                    // ----------------------------------------------------
                    // Update existing result
                    // ----------------------------------------------------

                    existingResult.MeasuredValue = measuredValue;
                    existingResult.IsValid = isValid;
                }
                else
                {
                    // ----------------------------------------------------
                    // Create new result
                    // ----------------------------------------------------

                    var analysisResult = new AnalysisResult
                    {
                        SampleRequestId = sampleRequest.Id,

                        AnalysisParameterId =
                            submittedResult.ParameterId,

                        MeasuredValue = measuredValue,

                        IsValid = isValid
                    };

                    await _context.AnalysisResults.AddAsync(
                        analysisResult);
                }
            }

            // ============================================================
            // 6. Persist everything
            //
            // sampleRequest status was already changed by the service
            // through the domain methods:
            //
            //     KeepAsReceived()
            //     MarkInProgress()
            //     Complete()
            //
            // Therefore SaveChangesAsync() persists BOTH:
            //
            //     SampleRequest status
            //     AnalysisResults
            //
            // together.
            // ============================================================

            var saveResult = await _dbContext.SaveChangesAsync();

            if (saveResult.IsFailure)
            {
                return Result.Failure(
                    "Failed to save analysis results.",
                    Result.FailedReasonEnum.DbRestriction);
            }

            return Result.Success();
        }






    }
}
