using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IBlogCommentRepository
    {
        Task<BlogComment?> GetByIdAsync(int id);
        Task<List<BlogComment>> GetByPostIdAsync(int postId, int page, int pageSize, bool approvedOnly = true);
        Task<int> GetCountByPostIdAsync(int postId, bool approvedOnly = true);
        Task AddAsync(BlogComment comment);
        Task UpdateAsync(BlogComment comment);
        Task DeleteAsync(BlogComment comment);
    }
}
