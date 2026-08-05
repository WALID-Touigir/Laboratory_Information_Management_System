using LIMS_Application.Collection__Point.DTOs;
using LIMS_Application.Collection__Point.Interfaces;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories
{
    public class CollectionPointRepository : ICollectionPointRepository
    {
        private readonly ApplicationDbContext _context;

        public CollectionPointRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<CollectionPointDto>> GetAll()
        {
            return await _context.CollectionPoints
                .AsNoTracking()
                .Select(x => new CollectionPointDto
                {
                    Id = x.Id,
                    Name = x.Name,
                    IsActive = x.IsActive
                })
                .ToListAsync();
        }

        public async Task<CollectionPoint?> GetByIdAsync(int id)
        {
            return await _context.CollectionPoints.FirstOrDefaultAsync(x => x.Id == id);
        }

        public async Task<bool> ExistsByNameAsync(string name)
        {
            return await _context.CollectionPoints
                .AnyAsync(x => x.Name == name);
        }

        public async Task AddAsync(CollectionPoint collectionPoint)
        {
            await _context.CollectionPoints.AddAsync(collectionPoint);
        }

        public void Update(CollectionPoint collectionPoint)
        {
            _context.CollectionPoints.Update(collectionPoint);
        }

        public void Delete(CollectionPoint collectionPoint)
        {
            _context.CollectionPoints.Remove(collectionPoint);
        }
    }
}