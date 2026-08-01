using LIMS_Application.Products.DTOs;
using LIMS_Application.Products.Interfaces;
using LIMS_Domain.Common;
using LIMS_Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace LIMS_Infrastructure.Persistence.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<bool> ExistsByCodeAsync(string code)
    {
        return await _context.Products.AnyAsync(x => x.Code == code);
    }
    public async Task<Product> GetByIdAsync(int Id)
    {
        return await _context.Products.FindAsync(Id);
    }
    public async Task<List<Product>> GetProductsAsync()
    {
        return await _context.Products.AsNoTracking().ToListAsync();
    }

    public async Task<List<ListProductDto>> GetProductsCatalogAsync()
    {
        return await _context.Products.AsNoTracking()
         .Select(p => new ListProductDto
         {
             Id = p.Id,
             Name = p.Name
         })
         .ToListAsync();
    }
    public async Task<bool> ExistsByIdAsync(int Id)
    {
        return await _context.Products.AnyAsync(x => x.Id == Id);
    }

    public async Task AddAsync(Product product)
    {
        await _context.Products.AddAsync(product);
    }
    public async Task UpdateAsync(Product product)
    {
        _context.Products.Update(product);
    }
    public async Task DeleteAsync(Product product)
    {
        _context.Products.Remove(product);
    }

}