using System.ComponentModel.DataAnnotations.Schema;

namespace Core.Entities
{
    public class BlogPostProduct
    {
        public int Id { get; set; }

        public int BlogPostId { get; set; }
        [ForeignKey(nameof(BlogPostId))]
        public BlogPost? BlogPost { get; set; }

        public int ProductId { get; set; }
        [ForeignKey(nameof(ProductId))]
        public Product? Product { get; set; }
    }
}
