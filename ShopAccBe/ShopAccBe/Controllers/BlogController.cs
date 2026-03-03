using Core.Entities;
using Core.Enums;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace ShopAccBe.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class BlogController : Controller
    {
        private readonly IBlogPostService _postService;
        private readonly IBlogCommentService _commentService;

        public BlogController(IBlogPostService postService, IBlogCommentService commentService)
        {
            _postService = postService;
            _commentService = commentService;
        }

        // ==================== DTOs ====================

        public class CreateBlogPostRequest
        {
            public string Title { get; set; } = "";
            public string Content { get; set; } = "";
            public string? ThumbnailUrl { get; set; }
            public string Status { get; set; } = "Draft";
            public List<int>? RelatedProductIds { get; set; }
        }

        public class UpdateBlogPostRequest
        {
            public string Title { get; set; } = "";
            public string Content { get; set; } = "";
            public string? ThumbnailUrl { get; set; }
            public string Status { get; set; } = "Draft";
            public List<int>? RelatedProductIds { get; set; }
        }

        public class CreateCommentRequest
        {
            public string Content { get; set; } = "";
            public int? ParentCommentId { get; set; }
        }

        public class UpdateCommentRequest
        {
            public string Content { get; set; } = "";
        }

        // ==================== Public Blog Post Endpoints ====================

        /// <summary>GET /api/Blog?page=1&pageSize=10 - List published posts</summary>
        [HttpGet]
        public async Task<IActionResult> GetPublishedPosts([FromQuery] int page = 1, [FromQuery] int pageSize = 10)
        {
            var (posts, totalCount) = await _postService.GetPublishedAsync(page, pageSize);
            return Ok(new { items = posts, totalCount, page, pageSize });
        }

        /// <summary>GET /api/Blog/{slug} - Get published post by slug</summary>
        [HttpGet("{slug}")]
        public async Task<IActionResult> GetPostBySlug(string slug)
        {
            var post = await _postService.GetPublishedBySlugAsync(slug);
            if (post == null) return NotFound(new { message = "Post not found" });
            return Ok(post);
        }

        // ==================== Admin Blog Post Endpoints ====================

        /// <summary>GET /api/Blog/admin?page=1&pageSize=10&status=Draft - List all posts (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpGet("admin")]
        public async Task<IActionResult> GetAllPosts(
            [FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string? status = null)
        {
            BlogPostStatus? statusEnum = null;
            if (!string.IsNullOrEmpty(status) && Enum.TryParse<BlogPostStatus>(status, true, out var parsed))
                statusEnum = parsed;

            var (posts, totalCount) = await _postService.GetAllAsync(page, pageSize, statusEnum);
            return Ok(new { items = posts, totalCount, page, pageSize });
        }

        /// <summary>GET /api/Blog/admin/{id} - Get post by ID (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpGet("admin/{id:int}")]
        public async Task<IActionResult> GetPostById(int id)
        {
            var post = await _postService.GetByIdAsync(id);
            if (post == null) return NotFound(new { message = "Post not found" });
            return Ok(post);
        }

        /// <summary>POST /api/Blog/admin - Create blog post (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpPost("admin")]
        public async Task<IActionResult> CreatePost([FromBody] CreateBlogPostRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Content))
                return BadRequest(new { message = "Title and Content are required" });

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var authorId)) return Unauthorized();

            if (!Enum.TryParse<BlogPostStatus>(request.Status, true, out var status))
                status = BlogPostStatus.Draft;

            var post = new BlogPost
            {
                Title = request.Title,
                Content = request.Content,
                ThumbnailUrl = request.ThumbnailUrl,
                Status = status,
                AuthorId = authorId
            };

            var created = await _postService.CreateAsync(post);

            if (request.RelatedProductIds != null && request.RelatedProductIds.Count > 0)
                await _postService.SetRelatedProductsAsync(created.Id, request.RelatedProductIds);

            return Ok(new { message = "Blog post created successfully", id = created.Id, slug = created.Slug });
        }

        /// <summary>PUT /api/Blog/admin/{id} - Update blog post (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpPut("admin/{id:int}")]
        public async Task<IActionResult> UpdatePost(int id, [FromBody] UpdateBlogPostRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Title) || string.IsNullOrWhiteSpace(request.Content))
                return BadRequest(new { message = "Title and Content are required" });

            if (!Enum.TryParse<BlogPostStatus>(request.Status, true, out var status))
                status = BlogPostStatus.Draft;

            try
            {
                var post = new BlogPost
                {
                    Id = id,
                    Title = request.Title,
                    Content = request.Content,
                    ThumbnailUrl = request.ThumbnailUrl,
                    Status = status
                };
                await _postService.UpdateAsync(post);

                if (request.RelatedProductIds != null)
                    await _postService.SetRelatedProductsAsync(id, request.RelatedProductIds);

                return Ok(new { message = "Blog post updated successfully" });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Post not found" });
            }
        }

        /// <summary>DELETE /api/Blog/admin/{id} - Soft-delete post (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpDelete("admin/{id:int}")]
        public async Task<IActionResult> DeletePost(int id)
        {
            try
            {
                await _postService.SoftDeleteAsync(id);
                return Ok(new { message = "Blog post deleted successfully" });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Post not found" });
            }
        }

        /// <summary>PUT /api/Blog/admin/{id}/products - Set related products (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpPut("admin/{id:int}/products")]
        public async Task<IActionResult> SetRelatedProducts(int id, [FromBody] List<int> productIds)
        {
            try
            {
                await _postService.SetRelatedProductsAsync(id, productIds);
                return Ok(new { message = "Related products updated" });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Post not found" });
            }
        }

        // ==================== Public Comment Endpoints ====================

        /// <summary>GET /api/Blog/{postId}/comments?page=1&pageSize=20 - List approved comments</summary>
        [HttpGet("{postId:int}/comments")]
        public async Task<IActionResult> GetComments(int postId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var (comments, totalCount) = await _commentService.GetByPostIdAsync(postId, page, pageSize, approvedOnly: true);
            return Ok(new { items = comments, totalCount, page, pageSize });
        }

        /// <summary>POST /api/Blog/{postId}/comments - Add comment (authenticated)</summary>
        [Authorize]
        [HttpPost("{postId:int}/comments")]
        public async Task<IActionResult> AddComment(int postId, [FromBody] CreateCommentRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest(new { message = "Content is required" });

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId)) return Unauthorized();

            try
            {
                var comment = new BlogComment
                {
                    BlogPostId = postId,
                    UserId = userId,
                    Content = request.Content,
                    ParentCommentId = request.ParentCommentId
                };
                var created = await _commentService.AddCommentAsync(comment);
                return Ok(new { message = "Comment added successfully", id = created.Id });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
        }

        /// <summary>PUT /api/Blog/comments/{id} - Edit own comment</summary>
        [Authorize]
        [HttpPut("comments/{id:int}")]
        public async Task<IActionResult> UpdateComment(int id, [FromBody] UpdateCommentRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Content))
                return BadRequest(new { message = "Content is required" });

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId)) return Unauthorized();

            try
            {
                await _commentService.UpdateCommentAsync(id, userId, request.Content);
                return Ok(new { message = "Comment updated successfully" });
            }
            catch (KeyNotFoundException) { return NotFound(new { message = "Comment not found" }); }
            catch (UnauthorizedAccessException) { return Forbid(); }
        }

        /// <summary>DELETE /api/Blog/comments/{id} - Delete own comment</summary>
        [Authorize]
        [HttpDelete("comments/{id:int}")]
        public async Task<IActionResult> DeleteComment(int id)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdClaim, out var userId)) return Unauthorized();

            try
            {
                await _commentService.DeleteCommentAsync(id, userId, isAdmin: false);
                return Ok(new { message = "Comment deleted successfully" });
            }
            catch (KeyNotFoundException) { return NotFound(new { message = "Comment not found" }); }
            catch (UnauthorizedAccessException) { return Forbid(); }
        }

        // ==================== Admin Comment Endpoints ====================

        /// <summary>GET /api/Blog/admin/{postId}/comments - List all comments incl unapproved (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpGet("admin/{postId:int}/comments")]
        public async Task<IActionResult> GetAdminComments(int postId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var (comments, totalCount) = await _commentService.GetByPostIdAsync(postId, page, pageSize, approvedOnly: false);
            return Ok(new { items = comments, totalCount, page, pageSize });
        }

        /// <summary>PUT /api/Blog/admin/comments/{id}/approve - Approve comment (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpPut("admin/comments/{id:int}/approve")]
        public async Task<IActionResult> ApproveComment(int id)
        {
            try
            {
                await _commentService.ApproveCommentAsync(id);
                return Ok(new { message = "Comment approved" });
            }
            catch (KeyNotFoundException) { return NotFound(new { message = "Comment not found" }); }
        }

        /// <summary>DELETE /api/Blog/admin/comments/{id} - Delete any comment (admin)</summary>
        [Authorize(Roles = "Admin")]
        [HttpDelete("admin/comments/{id:int}")]
        public async Task<IActionResult> AdminDeleteComment(int id)
        {
            try
            {
                await _commentService.DeleteCommentAsync(id, 0, isAdmin: true);
                return Ok(new { message = "Comment deleted" });
            }
            catch (KeyNotFoundException) { return NotFound(new { message = "Comment not found" }); }
        }
    }
}
