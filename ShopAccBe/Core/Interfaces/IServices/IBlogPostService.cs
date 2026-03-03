using Core.Entities;
using Core.Enums;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IBlogPostService
    {
        Task<BlogPost> CreateAsync(BlogPost post);
        Task<BlogPost> UpdateAsync(BlogPost post);
        Task SoftDeleteAsync(int id);
        Task<BlogPost?> GetByIdAsync(int id);
        Task<BlogPost?> GetPublishedBySlugAsync(string slug);
        Task<(List<BlogPost> Posts, int TotalCount)> GetPublishedAsync(int page, int pageSize);
        Task<(List<BlogPost> Posts, int TotalCount)> GetAllAsync(int page, int pageSize, BlogPostStatus? status);
        Task SetRelatedProductsAsync(int blogPostId, List<int> productIds);
    }
}
