using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Core.Entities
{
    public class BlogComment
    {
        public int Id { get; set; }

        public int BlogPostId { get; set; }
        [ForeignKey(nameof(BlogPostId))]
        public BlogPost? BlogPost { get; set; }

        public int UserId { get; set; }
        [ForeignKey(nameof(UserId))]
        public User? User { get; set; }

        [Required]
        [MaxLength(1000)]
        public string Content { get; set; }

        public bool IsApproved { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // Self-referencing for threaded replies
        public int? ParentCommentId { get; set; }
        [ForeignKey(nameof(ParentCommentId))]
        public BlogComment? ParentComment { get; set; }
        public ICollection<BlogComment> Replies { get; set; } = new List<BlogComment>();
    }
}
