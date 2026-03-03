using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly ShopAccContext _context;

        public ProductRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task AddAsync(Product product)
        {
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
        }

        public Task DeleteAsync(int id)
        {
            _context.Products.Remove(new Product { Id = id });
            return _context.SaveChangesAsync();
        }

        public async Task<List<Product>> GetAllAsync() => await _context.Products.Include(p => p.Category).ToListAsync();

        public async Task<Product> GetByIdAsync(int id) => await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.Id == id);

        public async Task<Product> GetBySKU(string sku) => await _context.Products.Include(p => p.Category).FirstOrDefaultAsync(p => p.SKU == sku);

        public async Task<List<Product>> GetProductsByCategoryIdAsync(int categoryid) => await _context.Products.Include(p => p.Category).Where(p => p.CategoryId == categoryid).ToListAsync();

        public Task UpdateAsync(Product product)
        {
           _context.Products.Update(product);
            return _context.SaveChangesAsync();
        }
    }
}
