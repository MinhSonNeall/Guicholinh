using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class BlogCommentRepository : IBlogCommentRepository
    {
        private readonly ShopAccContext _context;

        public BlogCommentRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task<BlogComment?> GetByIdAsync(int id)
        {
            return await _context.BlogComments
                .Include(bc => bc.User)
                .FirstOrDefaultAsync(bc => bc.Id == id);
        }

        public async Task<List<BlogComment>> GetByPostIdAsync(int postId, int page, int pageSize, bool approvedOnly = true)
        {
            // Fetch only top-level comments; replies are included via navigation property
            var query = _context.BlogComments
                .Where(bc => bc.BlogPostId == postId && bc.ParentCommentId == null);

            if (approvedOnly)
                query = query.Where(bc => bc.IsApproved);

            return await query
                .Include(bc => bc.User)
                .Include(bc => bc.Replies.Where(r => !approvedOnly || r.IsApproved))
                    .ThenInclude(r => r.User)
                .OrderByDescending(bc => bc.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<int> GetCountByPostIdAsync(int postId, bool approvedOnly = true)
        {
            // Count only top-level comments for pagination
            var query = _context.BlogComments.Where(bc => bc.BlogPostId == postId && bc.ParentCommentId == null);
            if (approvedOnly)
                query = query.Where(bc => bc.IsApproved);
            return await query.CountAsync();
        }

        public async Task AddAsync(BlogComment comment)
        {
            await _context.BlogComments.AddAsync(comment);
            await _context.SaveChangesAsync();
        }

        public async Task UpdateAsync(BlogComment comment)
        {
            _context.BlogComments.Update(comment);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(BlogComment comment)
        {
            _context.BlogComments.Remove(comment);
            await _context.SaveChangesAsync();
        }
    }
}
