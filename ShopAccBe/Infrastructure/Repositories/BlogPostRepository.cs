using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class BlogPostRepository : IBlogPostRepository
    {
        private readonly ShopAccContext _context;

        public BlogPostRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task<BlogPost?> GetByIdAsync(int id)
        {
            return await _context.BlogPosts
                .Include(bp => bp.Author)
                .Include(bp => bp.BlogPostProducts).ThenInclude(bpp => bpp.Product)
                .FirstOrDefaultAsync(bp => bp.Id == id && !bp.IsDeleted);
        }

        public async Task<BlogPost?> GetBySlugAsync(string slug)
        {
            return await _context.BlogPosts
                .Include(bp => bp.Author)
                .Include(bp => bp.BlogPostProducts).ThenInclude(bpp => bpp.Product)
                .FirstOrDefaultAsync(bp => bp.Slug == slug && !bp.IsDeleted && bp.Status == BlogPostStatus.Published);
        }

        public async Task<List<BlogPost>> GetPublishedAsync(int page, int pageSize)
        {
            return await _context.BlogPosts
                .Where(bp => !bp.IsDeleted && bp.Status == BlogPostStatus.Published)
                .Include(bp => bp.Author)
                .OrderByDescending(bp => bp.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<int> GetPublishedCountAsync()
        {
            return await _context.BlogPosts
                .CountAsync(bp => !bp.IsDeleted && bp.Status == BlogPostStatus.Published);
        }

        public async Task<List<BlogPost>> GetAllAsync(int page, int pageSize, BlogPostStatus? status = null)
        {
            var query = _context.BlogPosts.Where(bp => !bp.IsDeleted);
            if (status.HasValue)
                query = query.Where(bp => bp.Status == status.Value);

            return await query
                .Include(bp => bp.Author)
                .OrderByDescending(bp => bp.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<int> GetAllCountAsync(BlogPostStatus? status = null)
        {
            var query = _context.BlogPosts.Where(bp => !bp.IsDeleted);
            if (status.HasValue)
                query = query.Where(bp => bp.Status == status.Value);
            return await query.CountAsync();
        }

        public async Task AddAsync(BlogPost post)
        {
            await _context.BlogPosts.AddAsync(post);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(BlogPost post)
        {
            _context.BlogPosts.Update(post);
            await _context.SaveChangesAsync();
        }

        public async Task<bool> SlugExistsAsync(string slug, int? excludeId = null)
        {
            var query = _context.BlogPosts.Where(bp => bp.Slug == slug);
            if (excludeId.HasValue)
                query = query.Where(bp => bp.Id != excludeId.Value);
            return await query.AnyAsync();
        }
    }
}
