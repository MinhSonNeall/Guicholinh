using Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure
{
    public class ShopAccContext : DbContext
    {
        public ShopAccContext(DbContextOptions<ShopAccContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }

        public DbSet<Cart> Carts { get; set; }

        public DbSet<CartItem> CartItems { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductFeedback> ProductFeedbacks { get; set; }

        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        public DbSet<ChatConversation> ChatConversations { get; set; }
        public DbSet<ChatMessage> ChatMessages { get; set; }

        public DbSet<RefreshToken> RefreshTokens { get; set; }
        public DbSet<EmailVerificationToken> EmailVerificationTokens { get; set; }

        public DbSet<WishlistItem> WishlistItems { get; set; }

        public DbSet<BlogPost> BlogPosts { get; set; }
        public DbSet<BlogComment> BlogComments { get; set; }
        public DbSet<BlogPostProduct> BlogPostProducts { get; set; }

        // ===================== Fluent API =====================

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // -------- Role - User (1:N) --------
            modelBuilder.Entity<User>()
                .HasOne(u => u.Role)
                .WithMany(r => r.Users)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            // -------- User - Order (1:N) --------
            modelBuilder.Entity<Order>()
                .HasOne(o => o.User)
                .WithMany(u => u.Orders)
                .HasForeignKey(o => o.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- Order - OrderItem (1:N) --------
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Order)
                .WithMany(o => o.OrderItems)
                .HasForeignKey(oi => oi.OrderId);

            // -------- Product - OrderItem (1:N) --------
            modelBuilder.Entity<OrderItem>()
                .HasOne(oi => oi.Product)
                .WithMany()
                .HasForeignKey(oi => oi.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // -------- Decimal precision --------
            modelBuilder.Entity<Order>()
                .Property(o => o.TotalAmount)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<OrderItem>()
                .Property(oi => oi.UnitPrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Product>()
                .Property(p => p.Price)
                .HasColumnType("decimal(18,2)");

            // -------- Category - Product (1:N) --------
            modelBuilder.Entity<Product>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId);

            // -------- Product - ProductFeedback (1:N) --------
            modelBuilder.Entity<ProductFeedback>()
                .HasOne(pf => pf.Product)
                .WithMany(p => p.Feedbacks)
                .HasForeignKey(pf => pf.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- User - ProductFeedback (1:N) --------
            modelBuilder.Entity<ProductFeedback>()
                .HasOne(pf => pf.User)
                .WithMany(u => u.Feedbacks)
                .HasForeignKey(pf => pf.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- ChatConversation - Users (2 FK) --------
            modelBuilder.Entity<ChatConversation>()
                .HasOne(c => c.UserA)
                .WithMany()
                .HasForeignKey(c => c.UserAId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ChatConversation>()
                .HasOne(c => c.UserB)
                .WithMany()
                .HasForeignKey(c => c.UserBId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<RefreshToken>()
                 .HasOne(rt => rt.User)
                 .WithMany(u => u.RefreshTokens)
                 .HasForeignKey(rt => rt.UserId)
                 .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<EmailVerificationToken>()
                .HasOne(t => t.User)
                .WithMany()
                .HasForeignKey(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- User - WishlistItem (1:N) --------
            modelBuilder.Entity<WishlistItem>()
                .HasOne(w => w.User)
                .WithMany(u => u.WishlistItems)
                .HasForeignKey(w => w.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<WishlistItem>()
                .HasOne(w => w.Product)
                .WithMany()
                .HasForeignKey(w => w.ProductId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<WishlistItem>()
                .HasIndex(w => new { w.UserId, w.ProductId })
                .IsUnique();

            // -------- ChatConversation - ChatMessage (1:N) --------
            modelBuilder.Entity<ChatMessage>()
                .HasOne(m => m.ChatConversation)
                .WithMany(c => c.Messages)
                .HasForeignKey(m => m.ChatConversationId);

            // -------- ChatMessage - Users (From / To) --------
            modelBuilder.Entity<ChatMessage>()
                .HasOne(m => m.FromUser)
                .WithMany()
                .HasForeignKey(m => m.FromUserId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<ChatMessage>()
                .HasOne(m => m.ToUser)
                .WithMany()
                .HasForeignKey(m => m.ToUserId)
                .OnDelete(DeleteBehavior.Restrict);

            // -------- BlogPost -> User (Author) --------
            modelBuilder.Entity<BlogPost>()
                .HasOne(bp => bp.Author)
                .WithMany()
                .HasForeignKey(bp => bp.AuthorId)
                .OnDelete(DeleteBehavior.Restrict);

            // -------- BlogPost -> BlogComment (1:N) --------
            modelBuilder.Entity<BlogComment>()
                .HasOne(bc => bc.BlogPost)
                .WithMany(bp => bp.Comments)
                .HasForeignKey(bc => bc.BlogPostId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- BlogComment -> User (1:N) --------
            modelBuilder.Entity<BlogComment>()
                .HasOne(bc => bc.User)
                .WithMany()
                .HasForeignKey(bc => bc.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // -------- BlogComment self-referencing (replies) --------
            modelBuilder.Entity<BlogComment>()
                .HasOne(bc => bc.ParentComment)
                .WithMany(bc => bc.Replies)
                .HasForeignKey(bc => bc.ParentCommentId)
                .OnDelete(DeleteBehavior.NoAction);

            // -------- BlogPostProduct -> BlogPost --------
            modelBuilder.Entity<BlogPostProduct>()
                .HasOne(bpp => bpp.BlogPost)
                .WithMany(bp => bp.BlogPostProducts)
                .HasForeignKey(bpp => bpp.BlogPostId)
                .OnDelete(DeleteBehavior.Cascade);

            // -------- BlogPostProduct -> Product --------
            modelBuilder.Entity<BlogPostProduct>()
                .HasOne(bpp => bpp.Product)
                .WithMany()
                .HasForeignKey(bpp => bpp.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            // ===================== Indexes =====================

            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<EmailVerificationToken>()
                .HasIndex(t => t.TokenHash)
                .IsUnique();

            modelBuilder.Entity<Product>()
                .HasIndex(p => p.SKU)
                .IsUnique();

            modelBuilder.Entity<ChatConversation>()
                .HasIndex(c => new { c.UserAId, c.UserBId })
                .IsUnique();

            modelBuilder.Entity<BlogPost>()
                .HasIndex(bp => bp.Slug)
                .IsUnique();

            modelBuilder.Entity<BlogPostProduct>()
                .HasIndex(bpp => new { bpp.BlogPostId, bpp.ProductId })
                .IsUnique();

            // ===================== Seed Data =====================

            modelBuilder.Entity<Role>().HasData(
                new Role
                {
                    Id = 1,
                    RoleName = "Customer"
                },
                new Role
                {
                    Id = 2,
                    RoleName = "Admin"
                }
                );

        }
    }
}
