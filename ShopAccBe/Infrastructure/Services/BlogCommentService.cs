using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class BlogCommentService : IBlogCommentService
    {
        private readonly IBlogCommentRepository _commentRepo;
        private readonly IBlogPostRepository _postRepo;

        public BlogCommentService(IBlogCommentRepository commentRepo, IBlogPostRepository postRepo)
        {
            _commentRepo = commentRepo;
            _postRepo = postRepo;
        }

        public async Task<BlogComment> AddCommentAsync(BlogComment comment)
        {
            var post = await _postRepo.GetByIdAsync(comment.BlogPostId);
            if (post == null || post.Status != BlogPostStatus.Published)
                throw new KeyNotFoundException("Blog post not found or not published");

            comment.CreatedAt = DateTime.UtcNow;
            comment.IsApproved = true;
            await _commentRepo.AddAsync(comment);
            return comment;
        }

        public async Task<(List<BlogComment> Comments, int TotalCount)> GetByPostIdAsync(
            int postId, int page, int pageSize, bool approvedOnly)
        {
            var comments = await _commentRepo.GetByPostIdAsync(postId, page, pageSize, approvedOnly);
            var count = await _commentRepo.GetCountByPostIdAsync(postId, approvedOnly);
            return (comments, count);
        }

        public async Task UpdateCommentAsync(int id, int userId, string content)
        {
            var comment = await _commentRepo.GetByIdAsync(id);
            if (comment == null) throw new KeyNotFoundException("Comment not found");
            if (comment.UserId != userId)
                throw new UnauthorizedAccessException("You can only edit your own comments");

            comment.Content = content;
            comment.UpdatedAt = DateTime.UtcNow;
            await _commentRepo.UpdateAsync(comment);
        }

        public async Task DeleteCommentAsync(int id, int userId, bool isAdmin)
        {
            var comment = await _commentRepo.GetByIdAsync(id);
            if (comment == null) throw new KeyNotFoundException("Comment not found");
            if (!isAdmin && comment.UserId != userId)
                throw new UnauthorizedAccessException("You can only delete your own comments");

            await _commentRepo.DeleteAsync(comment);
        }

        public async Task ApproveCommentAsync(int id)
        {
            var comment = await _commentRepo.GetByIdAsync(id);
            if (comment == null) throw new KeyNotFoundException("Comment not found");

            comment.IsApproved = true;
            await _commentRepo.UpdateAsync(comment);
        }
    }
}
