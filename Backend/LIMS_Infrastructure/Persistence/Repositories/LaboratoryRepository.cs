using LIMS_Application.Laboratory.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class LaboratoryRepository : ILaboratoryRepository
    {
        private readonly ApplicationDbContext _context;

        public LaboratoryRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Laboratory>> GetAllAsync()
        {
            return await _context.Laboratories
                .AsNoTracking()
                .ToListAsync();
        }

        public async Task<bool> ExistsByNameExceptIdAsync(string name, int id)
        {
            return await _context.Laboratories
                .AnyAsync(x => x.Name == name && x.Id != id);
        }

        public async Task<Laboratory?> GetByIdAsync(int id)
        {
            return await _context.Laboratories
                .FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<bool> ExistsByIdAsync(int id)
        {
            return await _context.Laboratories
                .AnyAsync(x => x.Id == id);
        }

        public async Task<bool> ExistsByNameAsync(string name)
        {
            return await _context.Laboratories
                .AnyAsync(x => x.Name == name);
        }

        public async Task AddAsync(Laboratory laboratory)
        {
            await _context.Laboratories.AddAsync(laboratory);
        }

        public void Update(Laboratory laboratory)
        {
            _context.Laboratories.Update(laboratory);
        }

        public void Delete(Laboratory laboratory)
        {
            _context.Laboratories.Remove(laboratory);
        }
    }
}