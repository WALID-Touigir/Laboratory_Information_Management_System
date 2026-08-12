using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Common.Interfaces;
using LIMS_Application.Completed__Analysis.DTOs;
using LIMS_Application.Completed__Analysis.Interfaces;
using Microsoft.EntityFrameworkCore;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class CompletedAnalysisRepository : ICompletedAnalysisRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly IDatabaseContext _dbContext;

        public CompletedAnalysisRepository(ApplicationDbContext context, IDatabaseContext dbContext)
        {
            _context = context;
            _dbContext = dbContext;
        }
        public async Task<CompletedAnalysisLookupDto> GetCompletedAnalysisLookupsAsync()
        {
            var productsTask = _context.Products
                .AsNoTracking()
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .OrderBy(x => x.Name)
                .ToListAsync();

            var analysisTypesTask = _context.AnalysisTypes
                .AsNoTracking()
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .OrderBy(x => x.Name)
                .ToListAsync();

            var laboratoriesTask = _context.Laboratories
                .AsNoTracking()
                .Select(x => new LookupItemDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .OrderBy(x => x.Name)
                .ToListAsync();

            await Task.WhenAll(
                productsTask,
                analysisTypesTask,
                laboratoriesTask);

            return new CompletedAnalysisLookupDto
            {
                Products = await productsTask,
                AnalysisTypes = await analysisTypesTask,
                Laboratories = await laboratoriesTask
            };
        }


        public async Task<CompletedAnalysesResponseDto> GetCompletedAnalysisAsync(
        int page,
        int pageSize,
        string? search,
        int? productId,
        int? analysisTypeId,
        int laboratoryId,
        enRequestStatus? status,
        DateTime? fromDate,
        DateTime? toDate,
        CompletedAnalysisSortField sortField,
        CompletedAnalysisSortDirection sortDirection)
        {
            var query = _context.SampleRequests
                .AsNoTracking()
                .Where(x =>
                    x.LaboratoryId == laboratoryId &&
                    x.Status == enRequestStatus.Completed);

            // ============================================================
            // Search
            // ============================================================

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.RequestNumber.Contains(search) ||
                    x.Product.Name.Contains(search) ||
                    x.AnalysisType.Name.Contains(search));
            }

            // ============================================================
            // Product filter
            // ============================================================

            if (productId.HasValue)
            {
                query = query.Where(x =>
                    x.ProductId == productId.Value);
            }

            // ============================================================
            // Analysis type filter
            // ============================================================

            if (analysisTypeId.HasValue)
            {
                query = query.Where(x =>
                    x.AnalysisTypeId == analysisTypeId.Value);
            }

            // ============================================================
            // Laboratory filter
            //
            // Normally this is already enforced by laboratoryId.
            // We intentionally don't allow request.LaboratoryId to
            // override the authenticated laboratory.
            // ============================================================

            query = query.Where(x =>
                x.LaboratoryId == laboratoryId);

            // ============================================================
            // Status filter
            //
            // Since this endpoint is for completed analyses, the query
            // already restricts results to Completed.
            //
            // If a Status filter is supplied, it must therefore also
            // be Completed.
            // ============================================================

            if (status.HasValue)
            {
                query = query.Where(x =>
                    x.Status == status.Value);
            }

            // ============================================================
            // Date filters
            // ============================================================

            if (fromDate.HasValue)
            {
                query = query.Where(x =>
                    x.CompletionDate >= fromDate.Value);
            }

            if (toDate.HasValue)
            {
                query = query.Where(x =>
                    x.CompletionDate <= toDate.Value);
            }

            // ============================================================
            // Total records
            // ============================================================

            var totalRecords = await query.CountAsync();

            // ============================================================
            // Sorting
            // ============================================================

            query = (sortField, sortDirection) switch
            {
                (CompletedAnalysisSortField.RequestId,
                    CompletedAnalysisSortDirection.Asc)
                    => query.OrderBy(x => x.RequestNumber),

                (CompletedAnalysisSortField.RequestId,
                    CompletedAnalysisSortDirection.Desc)
                    => query.OrderByDescending(x => x.RequestNumber),

                (CompletedAnalysisSortField.ProductName,
                    CompletedAnalysisSortDirection.Asc)
                    => query.OrderBy(x => x.Product.Name),

                (CompletedAnalysisSortField.ProductName,
                    CompletedAnalysisSortDirection.Desc)
                    => query.OrderByDescending(x => x.Product.Name),

                (CompletedAnalysisSortField.CompletedDate,
                    CompletedAnalysisSortDirection.Asc)
                    => query.OrderBy(x => x.CompletionDate),

                (CompletedAnalysisSortField.CompletedDate,
                    CompletedAnalysisSortDirection.Desc)
                    => query.OrderByDescending(x => x.CompletionDate),

                (CompletedAnalysisSortField.ProcessingTime,
                    CompletedAnalysisSortDirection.Asc)
                    => query.OrderBy(x =>
                        x.CompletionDate - x.ReceptionDate),

                (CompletedAnalysisSortField.ProcessingTime,
                    CompletedAnalysisSortDirection.Desc)
                    => query.OrderByDescending(x =>
                        x.CompletionDate - x.ReceptionDate),

                (CompletedAnalysisSortField.Status,
                    CompletedAnalysisSortDirection.Asc)
                    => query.OrderBy(x => x.Status),

                (CompletedAnalysisSortField.Status,
                    CompletedAnalysisSortDirection.Desc)
                    => query.OrderByDescending(x => x.Status),

                _ => query.OrderByDescending(x => x.CompletionDate)
            };

            // ============================================================
            // Pagination + Projection
            // ============================================================

            var items = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new CompletedAnalysisItemDto
                {
                    RequestId = x.RequestNumber,

                    ProductName = x.Product.Name,

                    ProductPhaseName = x.ProductPhase.Name,

                    AnalysisTypeName = x.AnalysisType.Name,

                    CollectionPointName = x.CollectionPoint.Name,

                    LaboratoryName = x.Laboratory.Name,

                    RequestDate = x.RequestDate,

                    CompletedDate = x.CompletionDate.Value,

                    ProcessingTime = (x.CompletionDate - x.ReceptionDate).ToString()!,

                    Status = x.Status
                })
                .ToListAsync();

            // ============================================================
            // Pagination
            // ============================================================

            var totalPages =
                (int)Math.Ceiling(
                    totalRecords / (double)pageSize);

            return new CompletedAnalysesResponseDto
            {
                Samples = items,

                Pagination = new PaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalPages = totalPages,
                    TotalRecords = totalRecords
                }
            };
        }

        public async Task<bool> IsRequestExistAndBelongToLaboratoryAsync(string requestNumber, int laboratoryId)
        {
            return await _context.SampleRequests
                .AsNoTracking()
                .AnyAsync(x =>
                    x.RequestNumber == requestNumber &&
                    x.LaboratoryId == laboratoryId);
        }

        public async Task<CompletedAnalysisReportDetailsDto?> GetDetailsAsync( string requestNumber, int laboratoryId)
        {
            var details = await _context.SampleRequests
                .AsNoTracking()
                .Where(x =>
                    x.RequestNumber == requestNumber &&
                    x.LaboratoryId == laboratoryId &&
                    x.Status == enRequestStatus.Completed)
                .Select(x => new CompletedAnalysisReportDetailsDto
                {
                    // ====================================================
                    // Identification
                    // ====================================================

                    RequestNumber = x.RequestNumber,


                    // ====================================================
                    // Request information
                    // ====================================================

                    RequesterName = x.Requester.FullName,

                    Priority = x.Priority,

                    Status = x.Status,

                    RequestDate = x.RequestDate,


                    // ====================================================
                    // Sample / Analysis information
                    // ====================================================

                    ProductName = x.Product.Name,

                    ProductPhaseName = x.ProductPhase.Name,

                    AnalysisTypeName = x.AnalysisType.Name,

                    CollectionPointName = x.CollectionPoint.Name,


                    // ====================================================
                    // Laboratory information
                    // ====================================================

                    LaboratoryName = x.Laboratory.Name,

                    AnalystName = x.Analyst.FullName,


                    // ====================================================
                    // Processing information
                    // ====================================================

                    ReceptionDate = x.ReceptionDate,

                    CompletionDate = x.CompletionDate,

                    ProcessingTime =
                        x.ReceptionDate.HasValue &&
                        x.CompletionDate.HasValue
                            ? x.CompletionDate.Value - x.ReceptionDate.Value
                            : null,


                    // ====================================================
                    // Observations
                    // ====================================================

                    LaboratoryObservation = x.ReceptionObservation,


                    // ====================================================
                    // Analysis results
                    // ====================================================

                    Results = x.AnalysisResults
                        .OrderBy(r => r.AnalysisParameter.DisplayOrder)
                        .Select(r => new AnalysisResultDetailsDto
                        {
                            ParameterId = r.AnalysisParameterId,

                            ParameterName = r.AnalysisParameter.Name,

                            Unit = r.AnalysisParameter.MeasurementUnit.Symbol,

                            ResultValue = r.MeasuredValue,

                            MinimumValue = r.AnalysisParameter.MinimumValue.Value,

                            MaximumValue = r.AnalysisParameter.MaximumValue.Value,

                            IsValid = r.IsValid
                        })
                        .ToList()
                })
                .FirstOrDefaultAsync();

            return details;
        }

    }
}
