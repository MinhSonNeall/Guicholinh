using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace Core.Entities
{
    public class ProductFeedback
    {
        public int Id { get; set; }

        public int ProductId { get; set; }
        [ForeignKey(nameof(ProductId))]
        public Product Product { get; set; }

        public int UserId { get; set; }
        [ForeignKey(nameof(UserId))]
        public User User { get; set; }

        // Rating from 1 to 5
        public int Rating { get; set; }

        // Optional comment
        public string? Comment { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}
