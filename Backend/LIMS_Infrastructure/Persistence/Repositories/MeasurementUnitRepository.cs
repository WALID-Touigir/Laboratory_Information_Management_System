using LIMS_Application.Measurement__Unit.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class MeasurementUnitRepository : IMeasurementUnitRepository
    {
        private readonly ApplicationDbContext _context;

        public MeasurementUnitRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<MeasurementUnit>> GetAll()
        {
            return await _context.MeasurementUnits.AsNoTracking().ToListAsync();
        }

        public async Task<MeasurementUnit?> GetByIdAsync(int id)
        {
            return await _context.MeasurementUnits.FindAsync(id);
        }

        public async Task<bool> ExistsByNameAsync(string name)
        {
            return await _context.MeasurementUnits
                .AnyAsync(x => x.Name == name);
        }

        public async Task<bool> ExistsBySymbolAsync(string symbol)
        {
            return await _context.MeasurementUnits
                .AnyAsync(x => x.Symbol == symbol);
        }

        public async Task AddAsync(MeasurementUnit measurementUnit)
        {
            await _context.MeasurementUnits.AddAsync(measurementUnit);
        }

        public void Update(MeasurementUnit measurementUnit)
        {
            _context.MeasurementUnits.Update(measurementUnit);
        }

        public void Delete(MeasurementUnit measurementUnit)
        {
            _context.MeasurementUnits.Remove(measurementUnit);
        }
    }
}