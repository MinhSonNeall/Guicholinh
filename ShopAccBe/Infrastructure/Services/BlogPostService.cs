using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class BlogPostService : IBlogPostService
    {
        private readonly IBlogPostRepository _repo;
        private readonly ShopAccContext _context;

        public BlogPostService(IBlogPostRepository repo, ShopAccContext context)
        {
            _repo = repo;
            _context = context;
        }

        public async Task<BlogPost> CreateAsync(BlogPost post)
        {
            post.Slug = await GenerateUniqueSlugAsync(post.Title);
            post.CreatedAt = DateTime.UtcNow;
            post.UpdatedAt = DateTime.UtcNow;
            await _repo.AddAsync(post);
            return post;
        }

        public async Task<BlogPost> UpdateAsync(BlogPost post)
        {
            var existing = await _repo.GetByIdAsync(post.Id);
            if (existing == null) throw new KeyNotFoundException("Blog post not found");

            // Regenerate slug if title changed
            if (existing.Title != post.Title)
                existing.Slug = await GenerateUniqueSlugAsync(post.Title, post.Id);

            existing.Title = post.Title;
            existing.Content = post.Content;
            existing.ThumbnailUrl = post.ThumbnailUrl;
            existing.Status = post.Status;
            existing.UpdatedAt = DateTime.UtcNow;

            await _repo.UpdateAsync(existing);
            return existing;
        }

        public async Task SoftDeleteAsync(int id)
        {
            var post = await _repo.GetByIdAsync(id);
            if (post == null) throw new KeyNotFoundException("Blog post not found");

            post.IsDeleted = true;
            post.UpdatedAt = DateTime.UtcNow;
            await _repo.UpdateAsync(post);
        }

        public Task<BlogPost?> GetByIdAsync(int id) => _repo.GetByIdAsync(id);

        public Task<BlogPost?> GetPublishedBySlugAsync(string slug) => _repo.GetBySlugAsync(slug);

        public async Task<(List<BlogPost> Posts, int TotalCount)> GetPublishedAsync(int page, int pageSize)
        {
            var posts = await _repo.GetPublishedAsync(page, pageSize);
            var count = await _repo.GetPublishedCountAsync();
            return (posts, count);
        }

        public async Task<(List<BlogPost> Posts, int TotalCount)> GetAllAsync(int page, int pageSize, BlogPostStatus? status)
        {
            var posts = await _repo.GetAllAsync(page, pageSize, status);
            var count = await _repo.GetAllCountAsync(status);
            return (posts, count);
        }

        public async Task SetRelatedProductsAsync(int blogPostId, List<int> productIds)
        {
            // Remove existing relations
            var existing = await _context.BlogPostProducts
                .Where(bpp => bpp.BlogPostId == blogPostId)
                .ToListAsync();
            _context.BlogPostProducts.RemoveRange(existing);

            // Add new relations
            foreach (var pid in productIds.Distinct())
            {
                _context.BlogPostProducts.Add(new BlogPostProduct
                {
                    BlogPostId = blogPostId,
                    ProductId = pid
                });
            }
            await _context.SaveChangesAsync();
        }

        /// <summary>
        /// Generate URL-safe slug from title, ensuring uniqueness by appending -2, -3, etc.
        /// </summary>
        private async Task<string> GenerateUniqueSlugAsync(string title, int? excludeId = null)
        {
            var slug = GenerateSlug(title);
            if (!await _repo.SlugExistsAsync(slug, excludeId))
                return slug;

            // Append counter until unique
            for (int i = 2; i < 100; i++)
            {
                var candidate = $"{slug}-{i}";
                if (!await _repo.SlugExistsAsync(candidate, excludeId))
                    return candidate;
            }
            // Fallback: append timestamp
            return $"{slug}-{DateTimeOffset.UtcNow.ToUnixTimeSeconds()}";
        }

        /// <summary>
        /// Convert title to URL-safe slug: lowercase, replace spaces/special chars with hyphens.
        /// </summary>
        private static string GenerateSlug(string title)
        {
            var slug = title.ToLowerInvariant().Trim();
            // Remove diacritics (Vietnamese characters)
            slug = RemoveDiacritics(slug);
            // Replace đ/Đ
            slug = slug.Replace("đ", "d").Replace("Đ", "d");
            // Replace non-alphanumeric with hyphen
            slug = Regex.Replace(slug, @"[^a-z0-9\s-]", "");
            // Replace multiple spaces/hyphens with single hyphen
            slug = Regex.Replace(slug, @"[\s-]+", "-");
            // Trim hyphens from start/end
            slug = slug.Trim('-');
            return string.IsNullOrEmpty(slug) ? "post" : slug;
        }

        private static string RemoveDiacritics(string text)
        {
            var normalized = text.Normalize(NormalizationForm.FormD);
            var sb = new StringBuilder();
            foreach (var c in normalized)
            {
                if (CharUnicodeInfo.GetUnicodeCategory(c) != UnicodeCategory.NonSpacingMark)
                    sb.Append(c);
            }
            return sb.ToString().Normalize(NormalizationForm.FormC);
        }
    }
}
