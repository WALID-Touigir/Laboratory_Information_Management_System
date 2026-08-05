using LIMS_Application.Product__Phase.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class ProductPhaseRepository : IProductPhaseRepository
    {
        private readonly ApplicationDbContext _context;

        public ProductPhaseRepository(ApplicationDbContext context)
        {
            _context = context;
        }


        public async Task<List<ProductPhase>> GetAllAsync()
        {
            return await _context.ProductPhases
                .AsNoTracking()
                .Include(x => x.PhaseAnalysisTypes)
                .ToListAsync();
        }


        public async Task<ProductPhase?> GetByIdAsync(int id)
        {
            return await _context.ProductPhases
                .Include(x => x.PhaseAnalysisTypes)
                .FirstOrDefaultAsync(x => x.Id == id);
        }


        public async Task<List<ProductPhase>> GetByProductIdAsync(int productId)
        {
            return await _context.ProductPhases
                .AsNoTracking()
                .Include(x => x.PhaseAnalysisTypes)
                .Where(x => x.ProductId == productId)
                .ToListAsync();
        }


        public async Task<bool> ExistsAsync(int productId, string name)
        {
            return await _context.ProductPhases
                .AnyAsync(x =>
                    x.ProductId == productId &&
                    x.Name == name);
        }


        public async Task AddAsync(ProductPhase productPhase)
        {
            await _context.ProductPhases.AddAsync(productPhase);
        }


        public void Update(ProductPhase productPhase)
        {
            _context.ProductPhases.Update(productPhase);
        }


        public void Delete(ProductPhase productPhase)
        {
            _context.ProductPhases.Remove(productPhase);
        }
    }
}