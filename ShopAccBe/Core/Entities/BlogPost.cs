using Core.Enums;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Core.Entities
{
    public class BlogPost
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; }

        [Required]
        [MaxLength(200)]
        public string Slug { get; set; }

        [Required]
        public string Content { get; set; }

        public string? ThumbnailUrl { get; set; }

        public BlogPostStatus Status { get; set; } = BlogPostStatus.Draft;

        public bool IsDeleted { get; set; } = false;

        public int AuthorId { get; set; }

        [ForeignKey(nameof(AuthorId))]
        public User? Author { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public ICollection<BlogComment> Comments { get; set; } = new List<BlogComment>();
        public ICollection<BlogPostProduct> BlogPostProducts { get; set; } = new List<BlogPostProduct>();
    }
}
