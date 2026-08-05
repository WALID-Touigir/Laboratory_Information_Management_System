using LIMS_Application.Analysis__Type.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class AnalysisTypeRepository : IAnalysisTypeRepository
    {
        private readonly ApplicationDbContext _context;

        public AnalysisTypeRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<AnalysisType>> GetAllAsync()
        {
            return await _context.AnalysisTypes
                .Include(x => x.PhaseAnalysisTypes)
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<AnalysisType?> GetByIdAsync(int id)
        {
            return await _context.AnalysisTypes
                .Include(x => x.PhaseAnalysisTypes)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<List<AnalysisType>> GetByPhaseAsync(int phaseId)
        {
            return await _context.AnalysisTypes
                .Include(x => x.PhaseAnalysisTypes)
                .Where(x => x.PhaseAnalysisTypes.Any(p => p.ProductPhaseId == phaseId))
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<bool> ExistsByNameAsync(string name)
        {
            return await _context.AnalysisTypes
                .AnyAsync(x => x.Name == name);
        }

        public async Task AddAsync(AnalysisType analysisType)
        {
            await _context.AnalysisTypes.AddAsync(analysisType);
        }

        public void Update(AnalysisType analysisType)
        {
            _context.AnalysisTypes.Update(analysisType);
        }

        public void Delete(AnalysisType analysisType)
        {
            _context.AnalysisTypes.Remove(analysisType);
        }
    }
}