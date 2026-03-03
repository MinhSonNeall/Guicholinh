using Core.Entities;
using Core.Enums;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IBlogPostRepository
    {
        Task<BlogPost?> GetByIdAsync(int id);
        Task<BlogPost?> GetBySlugAsync(string slug);
        Task<List<BlogPost>> GetPublishedAsync(int page, int pageSize);
        Task<int> GetPublishedCountAsync();
        Task<List<BlogPost>> GetAllAsync(int page, int pageSize, BlogPostStatus? status = null);
        Task<int> GetAllCountAsync(BlogPostStatus? status = null);
        Task AddAsync(BlogPost post);
        Task UpdateAsync(BlogPost post);
        Task<bool> SlugExistsAsync(string slug, int? excludeId = null);
    }
}
