using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class ProductFeedbackRepository : IProductFeedbackRepository
    {
        private readonly ShopAccContext _context;
        public ProductFeedbackRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task AddAsync(ProductFeedback feedback)
        {
            await _context.ProductFeedbacks.AddAsync(feedback);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(ProductFeedback feedback)
        {
            _context.ProductFeedbacks.Remove(feedback);
            await _context.SaveChangesAsync();
        }

        public async Task<ProductFeedback> GetByIdAsync(int id)
        {
            return await _context.ProductFeedbacks
                .Include(f => f.User)
                .Include(f => f.Product)
                .FirstOrDefaultAsync(f => f.Id == id);
        }

        public async Task<List<ProductFeedback>> GetByProductIdAsync(int productId, int page = 1, int pageSize = 20)
        {
            return await _context.ProductFeedbacks
                .Where(f => f.ProductId == productId)
                .Include(f => f.User)
                .OrderByDescending(f => f.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<List<ProductFeedback>> GetByUserIdAsync(int userId)
        {
            return await _context.ProductFeedbacks
                .Where(f => f.UserId == userId)
                .Include(f => f.Product)
                .ToListAsync();
        }

        public async Task UpdateAsync(ProductFeedback feedback)
        {
            _context.ProductFeedbacks.Update(feedback);
            await _context.SaveChangesAsync();
        }

        public async Task<double> GetAverageRatingAsync(int productId)
        {
            var ratings = await _context.ProductFeedbacks
                .Where(f => f.ProductId == productId)
                .Select(f => (double?)f.Rating)
                .ToListAsync();

            if (ratings == null || ratings.Count == 0) return 0.0;
            return ratings.Average() ?? 0.0;
        }
    }
}
