using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IBlogCommentService
    {
        Task<BlogComment> AddCommentAsync(BlogComment comment);
        Task<(List<BlogComment> Comments, int TotalCount)> GetByPostIdAsync(int postId, int page, int pageSize, bool approvedOnly);
        Task UpdateCommentAsync(int id, int userId, string content);
        Task DeleteCommentAsync(int id, int userId, bool isAdmin);
        Task ApproveCommentAsync(int id);
    }
}
