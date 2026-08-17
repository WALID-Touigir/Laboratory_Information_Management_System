using System;
using System.Collections.Generic;
using System.Text;
using LIMS_Application.Common.DTOs;
using LIMS_Application.Reports.DTOs;
using LIMS_Application.Reports.DTOs.laboratory;
using LIMS_Application.Reports.Interfaces;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class LaboratoryReportRepository : ILaboratoryReportRepository
    {
        private readonly ApplicationDbContext _context;

        public LaboratoryReportRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<VerificationDto?> VerifyReport(string token)
        {
            var result = await _context.DocumentVerifications
                .AsNoTracking()
                .Where(dv => dv.VerificationToken.ToString() == token)
                .Join(
                    _context.SampleRequests,
                    dv => dv.SampleRequestId,
                    sr => sr.Id,
                    (dv, sr) => new
                    {
                        RequestNumber = sr.RequestNumber,
                        IssuedDate = dv.IssuedAt,
                        IsVerified = !dv.IsRevoked
                    })
                .FirstOrDefaultAsync();

            if (result == null)
                return null;

            return new VerificationDto
            {
                RequestNumber = result.RequestNumber,
                IssuedDate = result.IssuedDate,
                IsVerified = result.IsVerified
            };
        }

        public async Task<ReportsLookupsDto> GetLookupsAsync()
        {
            var products = await _context.Products
                .AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new LaboratoryLookupDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            var analysisTypes = await _context.AnalysisTypes
                .AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new LaboratoryLookupDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            var laboratories = await _context.Laboratories
                .AsNoTracking()
                .OrderBy(x => x.Name)
                .Select(x => new LaboratoryLookupDto
                {
                    Id = x.Id,
                    Name = x.Name
                })
                .ToListAsync();

            return new ReportsLookupsDto
            {
                Products = products,
                AnalysisTypes = analysisTypes,
                Laboratories = laboratories
            };
        }

        public async Task<LaboratoryReportsDashboardDTO> GetDashboardAsync(DateOnly? fromDate,DateOnly? toDate,int? productId,int? analysisTypeId,int? laboratoryId)
        {
            // ============================================================
            // BASE QUERY
            // ============================================================

            var query = _context.SampleRequests
                .AsNoTracking()
                .AsQueryable();

            // ============================================================
            // DATE FILTER
            // ============================================================

            if (fromDate.HasValue)
            {
                var fromDateTime = fromDate.Value.ToDateTime(TimeOnly.MinValue);

                query = query.Where(x =>
                    x.RequestDate >= fromDateTime);
            }

            if (toDate.HasValue)
            {
                // Exclusive upper bound: the entire ToDate is included.
                var toDateExclusive =
                    toDate.Value
                        .AddDays(1)
                        .ToDateTime(TimeOnly.MinValue);

                query = query.Where(x =>
                    x.RequestDate < toDateExclusive);
            }

            // ============================================================
            // OTHER FILTERS
            // ============================================================

            if (productId.HasValue)
            {
                query = query.Where(x =>
                    x.ProductId == productId.Value);
            }

            if (analysisTypeId.HasValue)
            {
                query = query.Where(x =>
                    x.AnalysisTypeId == analysisTypeId.Value);
            }

            if (laboratoryId.HasValue)
            {
                query = query.Where(x =>
                    x.LaboratoryId == laboratoryId.Value);
            }

            // ============================================================
            // 1. COMPLETED ANALYSES BY DAY
            // ============================================================

            var completedAnalyses = await query
                .Where(x =>
                    x.Status == enRequestStatus.Completed &&
                    x.CompletionDate != null)
                .GroupBy(x =>
                    x.CompletionDate!.Value.Date)
                .Select(g => new DailyCompletedAnalysisDto
                {
                    Date = DateOnly.FromDateTime(g.Key),
                    CompletedCount = g.Count()
                })
                .OrderBy(x => x.Date)
                .ToListAsync();

            // ============================================================
            // 2. ANALYSIS TYPE STATISTICS
            // ============================================================

            var analysisTypes = await query
                .GroupBy(x => new
                {
                    x.AnalysisTypeId,
                    x.AnalysisType.Name
                })
                .Select(g => new AnalysisTypeStatisticDto
                {
                    AnalysisTypeId = g.Key.AnalysisTypeId,
                    AnalysisTypeName = g.Key.Name,
                    RequestCount = g.Count()
                })
                .OrderByDescending(x => x.RequestCount)
                .ThenBy(x => x.AnalysisTypeName)
                .ToListAsync();

            // ============================================================
            // 3. PRODUCT DISTRIBUTION
            // ============================================================

            var productCounts = await query
                .GroupBy(x => new
                {
                    x.ProductId,
                    x.Product.Name
                })
                .Select(g => new
                {
                    ProductId = g.Key.ProductId,
                    ProductName = g.Key.Name,
                    SampleCount = g.Count()
                })
                .OrderByDescending(x => x.SampleCount)
                .ThenBy(x => x.ProductName)
                .ToListAsync();

            // ============================================================
            // CALCULATE PRODUCT PERCENTAGES
            // ============================================================

            var totalSamples = productCounts.Sum(x =>
                x.SampleCount);

            var productDistribution = productCounts
                .Select(x => new ProductDistributionDto
                {
                    ProductId = x.ProductId,
                    ProductName = x.ProductName,
                    SampleCount = x.SampleCount,

                    Percentage = totalSamples == 0
                        ? 0
                        : Math.Round(
                            (decimal)x.SampleCount / totalSamples * 100,
                            2)
                })
                .ToList();

            // ============================================================
            // FINAL DASHBOARD
            // ============================================================

            return new LaboratoryReportsDashboardDTO
            {
                CompletedAnalyses = completedAnalyses,

                AnalysisTypes = analysisTypes,

                ProductDistribution = productDistribution
            };
        }


        public async Task<ReportArchiveResponseDto> GetArchiveAsync(
    int page,
    int pageSize,
    string? search,
    int? productId,
    int? analysisTypeId,
    int? laboratoryId,
    enRequestStatus? status,
    DateOnly? fromDate,
    DateOnly? toDate)

        {
            // ============================================================
            // Base query
            // ============================================================

            var query = _context.SampleRequests
                .AsNoTracking()
                .Include(x => x.Product)
                .Include(x => x.AnalysisType)
                .AsQueryable();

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
            // Filters
            // ============================================================

            if (productId.HasValue)
            {
                query = query.Where(x =>
                    x.ProductId == productId.Value);
            }

            if (analysisTypeId.HasValue)
            {
                query = query.Where(x =>
                    x.AnalysisTypeId == analysisTypeId.Value);
            }

            if (laboratoryId.HasValue)
            {
                query = query.Where(x =>
                    x.LaboratoryId == laboratoryId.Value);
            }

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
                var fromDateTime = fromDate.Value.ToDateTime(
                    TimeOnly.MinValue);

                query = query.Where(x =>
                    x.CompletionDate >= fromDateTime);
            }

            if (toDate.HasValue)
            {
                var toDateTimeExclusive = toDate.Value
                    .AddDays(1)
                    .ToDateTime(TimeOnly.MinValue);

                query = query.Where(x =>
                    x.CompletionDate < toDateTimeExclusive);
            }

            // ============================================================
            // Archive should contain completed/rejected documents
            // ============================================================

            query = query.Where(x =>
                x.Status == enRequestStatus.Completed ||
                x.Status == enRequestStatus.Rejected);

            // ============================================================
            // Total records
            // ============================================================

            var totalRecords = await query.CountAsync();

            // ============================================================
            // Pagination
            // ============================================================

            var reports = await query
                .OrderByDescending(x => x.CompletionDate)
                .ThenByDescending(x => x.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new ReportArchiveItemDto
                {
                    RequestId = x.RequestNumber,

                    ProductName = x.Product.Name,

                    AnalysisTypeName = x.AnalysisType.Name,

                    CompletedDate = x.CompletionDate!.Value,

                    ProcessingTime =
                        x.CompletionDate!.Value - x.RequestDate,

                    Status = x.Status
                })
                .ToListAsync();

            // ============================================================
            // Pagination information
            // ============================================================

            var totalPages = totalRecords == 0
                ? 0
                : (int)Math.Ceiling(
                    totalRecords / (double)pageSize);

            // ============================================================
            // Response
            // ============================================================

            return new ReportArchiveResponseDto
            {
                Reports = reports,

                Pagination = new PaginationDto
                {
                    Page = page,
                    PageSize = pageSize,
                    TotalPages = totalPages,
                    TotalRecords = totalRecords
                }
            };
        }





    }
}
