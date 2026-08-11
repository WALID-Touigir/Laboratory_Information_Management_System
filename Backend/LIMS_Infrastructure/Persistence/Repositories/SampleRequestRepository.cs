using LIMS_Application.Common.DTOs;
using LIMS_Application.ReceiveSamples.DTOs;
using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;
using static LIMS_Domain.Enums.Enums;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class SampleRequestRepository : ISampleRequestRepository
    {
        private readonly ApplicationDbContext _context;

        public SampleRequestRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<SampleRequest>> GetAllByRequesterIdAsync(int requesterId)
        {
            return await _context.SampleRequests
                .Include(x => x.Product)
                .Include(x => x.ProductPhase)
                .Include(x => x.AnalysisType)
                .Include(x => x.CollectionPoint)
                .Include(x => x.Requester)
                .Where(x => x.RequesterId == requesterId)
                .OrderByDescending(x => x.RequestDate)
                .ToListAsync();
        }

        public async Task<SampleRequest?> GetByRequestNumberAsync(string requestNumber)
        {
            return await _context.SampleRequests
                .Include(x => x.Product)
                .Include(x => x.ProductPhase)
                .Include(x => x.AnalysisType)
                .Include(x => x.CollectionPoint)
                .Include(x => x.Requester)
                .FirstOrDefaultAsync(x => x.RequestNumber == requestNumber);
        }


        public async Task<List<SampleRequest>> GetAllRequestsAsync()
        {
            return await _context.SampleRequests
                .Include(x => x.Product)
                .Include(x => x.ProductPhase)
                .Include(x => x.AnalysisType)
                .Include(x => x.CollectionPoint)
                .Include(x => x.Requester)
                .ToListAsync();
        }

        public async Task AddAsync(SampleRequest sampleRequest)
        {
            await _context.SampleRequests.AddAsync(sampleRequest);
        }

        public void Update(SampleRequest sampleRequest)
        {
            _context.SampleRequests.Update(sampleRequest);
        }

        public void Delete(SampleRequest sampleRequest)
        {
            _context.SampleRequests.Remove(sampleRequest);
        }


        public async Task<ReceiveSamplesResponseDto> GetReceiveSamplesAsync(int page, int pageSize, string? search, int? productId)
        {
            var query = _context.SampleRequests
                .AsNoTracking()
                .Where(x => x.Status == enRequestStatus.PendingReception);

            //==========================================================
            // SEARCH
            //==========================================================

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim();

                query = query.Where(x =>
                    x.RequestNumber.Contains(search) ||
                    x.Product.Name.Contains(search) ||
                    x.ProductPhase.Name.Contains(search) ||
                    x.AnalysisType.Name.Contains(search));
            }

            //==========================================================
            // PRODUCT FILTER
            //==========================================================

            if (productId.HasValue)
            {
                query = query.Where(x =>
                    x.ProductId == productId.Value);
            }

            //==========================================================
            // TOTAL RECORDS
            //==========================================================

            var totalRecords = await query.CountAsync();

            //==========================================================
            // TOTAL PAGES
            //==========================================================

            var totalPages = totalRecords == 0
                ? 0
                : (int)Math.Ceiling(
                    totalRecords / (double)pageSize);

            //==========================================================
            // PAGINATED SAMPLES
            //==========================================================

            var samples = await query
                .OrderByDescending(x => x.RequestDate)
                .ThenByDescending(x => x.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(x => new ReceiveSampleTableItemDto
                {
                    RequestId = x.RequestNumber,

                    ProductName = x.Product.Name,

                    ProductPhaseName = x.ProductPhase.Name,

                    AnalysisTypeName = x.AnalysisType.Name,

                    Priority = x.Priority,

                    RequestDate = x.RequestDate,

                    Status = x.Status
                })
                .ToListAsync();

            //==========================================================
            // RESPONSE
            //==========================================================

            return new ReceiveSamplesResponseDto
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



    }
}