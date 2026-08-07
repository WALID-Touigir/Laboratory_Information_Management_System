using LIMS_Application.Sample__Requests.Interfaces;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;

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
    }
}