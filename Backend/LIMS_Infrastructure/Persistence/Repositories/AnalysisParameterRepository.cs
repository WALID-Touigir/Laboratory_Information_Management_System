using LIMS_Application.Analysis__Parameter.Interfaces;
using LIMS_Domain.Entities;
using LIMS_Domain.Entities.Operational;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class AnalysisParameterRepository : IAnalysisParameterRepository
    {
        private readonly ApplicationDbContext _context;

        public AnalysisParameterRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<AnalysisParameter>> GetParametersByAnalysisTypeIdAsync( int analysisTypeId)
        {
            return await _context.AnalysisParameters
                .AsNoTracking()
                .Where(x => x.AnalysisTypeId == analysisTypeId)
                .OrderBy(x => x.DisplayOrder)
                .ToListAsync();
        }
        public async Task<List<AnalysisParameter>> GetParametersByIdsAsync(List<int> parameterIds)
        {
            return await _context.AnalysisParameters
                .Where(x => parameterIds.Contains(x.Id))
                .ToListAsync();
        }
        public async Task<List<AnalysisParameter>> GetAllAsync()
        {
            return await _context.AnalysisParameters
                .Include(x => x.MeasurementUnit)
                .Include(x => x.AnalysisType)
                .ToListAsync();
        }

        public async Task<AnalysisParameter?> GetByIdAsync(int id)
        {
            return await _context.AnalysisParameters
                .Include(x => x.MeasurementUnit)
                .Include(x => x.AnalysisType)
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<bool> ExistsAsync(int analysisTypeId, string name)
        {
            return await _context.AnalysisParameters.AnyAsync(x =>
                x.AnalysisTypeId == analysisTypeId &&
                x.Name == name);
        }

        public async Task AddAsync(AnalysisParameter analysisParameter)
        {
            await _context.AnalysisParameters.AddAsync(analysisParameter);
        }

        public void Update(AnalysisParameter analysisParameter)
        {
            _context.AnalysisParameters.Update(analysisParameter);
        }

        public void Delete(AnalysisParameter analysisParameter)
        {
            _context.AnalysisParameters.Remove(analysisParameter);
        }
    }
}