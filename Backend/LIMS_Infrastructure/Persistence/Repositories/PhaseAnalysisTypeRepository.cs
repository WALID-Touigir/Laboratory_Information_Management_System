using LIMS_Application.Phase__AnalysisType.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class PhaseAnalysisTypeRepository : IPhaseAnalysisTypeRepository
    {

        private readonly ApplicationDbContext _context;


        public PhaseAnalysisTypeRepository(ApplicationDbContext context)
        {
            _context = context;
        }



        public async Task<List<PhaseAnalysisType>> GetByAnalysisTypeIdAsync(
            int analysisTypeId)
        {
            return await _context.PhaseAnalysisTypes.Where(x => x.AnalysisTypeId == analysisTypeId)
                .ToListAsync();
        }




        public async Task<List<PhaseAnalysisType>> GetByPhaseIdAsync(
            int phaseId)
        {
            return await _context.PhaseAnalysisTypes
                .Where(x => x.ProductPhaseId == phaseId)
                .Include(x => x.AnalysisType)
                .ToListAsync();
        }




        public async Task<bool> ExistsAsync(
            int analysisTypeId,
            int productPhaseId)
        {
            return await _context.PhaseAnalysisTypes
                .AnyAsync(x =>
                    x.AnalysisTypeId == analysisTypeId &&
                    x.ProductPhaseId == productPhaseId);
        }




        public async Task AddAsync(
            PhaseAnalysisType phaseAnalysisType)
        {
            await _context.PhaseAnalysisTypes
                .AddAsync(phaseAnalysisType);
        }




        public void Delete(PhaseAnalysisType phaseAnalysisType)
        {
            _context.PhaseAnalysisTypes.Remove(phaseAnalysisType);
        }




        public void DeleteRange(
            IEnumerable<PhaseAnalysisType> phaseAnalysisTypes)
        {
            _context.PhaseAnalysisTypes
                .RemoveRange(phaseAnalysisTypes);
        }

    }
}