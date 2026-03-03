using Core.Entities;
using Core.Enums;
using Microsoft.Extensions.DependencyInjection;
using System.Linq;

namespace Infrastructure.Seed
{
    public static class DbSeeder
    {
        public static void Seed(IServiceProvider services)
        {
            using var scope = services.CreateScope();
            var context = scope.ServiceProvider.GetRequiredService<ShopAccContext>();

            SeedDefaultUsers(context);
            SeedAiAccountProducts(context);

            if (context.ChangeTracker.HasChanges())
            {
                context.SaveChanges();
            }
        }

        private static void SeedDefaultUsers(ShopAccContext context)
        {
            const string adminEmail = "admin@shopacc.local";
            const string adminUsername = "admin";
            const string adminPassword = "admin123";

            const string userEmail = "nguyenvana@shopacc.local";
            const string userUsername = "nguyenvana";
            const string userPassword = "customer123";

            var admin = context.Users.FirstOrDefault(u => u.UserName == adminUsername || u.Email == adminEmail);
            if (admin == null)
            {
                context.Users.Add(new User
                {
                    FullName = "Admin",
                    Email = adminEmail,
                    Phone = "0000000000",
                    UserName = adminUsername,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
                    RoleId = 2,
                    Status = UserStatus.Active,
                    CreatedAt = DateTime.UtcNow,
                    EmailConfirmed = true,
                    ProfileCompleted = true
                });
            }
            else
            {
                admin.FullName = "Admin";
                admin.Email = adminEmail;
                admin.Phone = "0000000000";
                admin.UserName = adminUsername;
                admin.PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword);
                admin.RoleId = 2;
                admin.Status = UserStatus.Active;
                admin.EmailConfirmed = true;
                admin.ProfileCompleted = true;
            }

            var user = context.Users.FirstOrDefault(u => u.UserName == userUsername || u.Email == userEmail);
            if (user == null)
            {
                context.Users.Add(new User
                {
                    FullName = "User",
                    Email = userEmail,
                    Phone = "0000000000",
                    UserName = userUsername,
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword(userPassword),
                    RoleId = 1,
                    Status = UserStatus.Active,
                    CreatedAt = DateTime.UtcNow,
                    EmailConfirmed = true,
                    ProfileCompleted = true
                });
            }
            else
            {
                user.FullName = "User";
                user.Email = userEmail;
                user.Phone = "0000000000";
                user.UserName = userUsername;
                user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(userPassword);
                user.RoleId = 1;
                user.Status = UserStatus.Active;
                user.EmailConfirmed = true;
                user.ProfileCompleted = true;
            }
        }

        private static void SeedAiAccountProducts(ShopAccContext context)
        {
            const string categoryName = "Tai khoan AI";
            const string categoryDescription = "Cac goi tai khoan AI nhu ChatGPT, Claude, Cursor, Gemini, Copilot.";

            var aiCategory = context.Categories.FirstOrDefault(c => c.Name == categoryName);
            if (aiCategory == null)
            {
                aiCategory = new Category
                {
                    Name = categoryName,
                    Description = categoryDescription
                };
                context.Categories.Add(aiCategory);
                context.SaveChanges();
            }

            aiCategory.Description = categoryDescription;

            var now = DateTime.UtcNow;
            var seedProducts = new List<Product>
            {
                new Product
                {
                    SKU = "ACC-CHATGPT-PLUS-1M",
                    Name = "ChatGPT Plus 1 thang",
                    Description = "Tai khoan ChatGPT Plus dung 1 thang.",
                    DetailedDescription = "Truy cap GPT-4.1/GPT-4o, toc do uu tien va cong cu nang cao.",
                    Price = 399000m,
                    DiscountPercent = 10,
                    StockQuantity = 120,
                    ImageUrl = "https://cdn.mediamart.vn/images/news/phien-ban-chatgpt-nao-ban-nen-dung_e5f47c45.jpg",
                    CategoryId = aiCategory.Id,
                    Status = ProductStatus.Active,
                    CreatedAt = now,
                    UpdatedAt = now
                },
                new Product
                {
                    SKU = "ACC-CLAUDE-PRO-1M",
                    Name = "Claude Pro 1 thang",
                    Description = "Tai khoan Claude Pro dung 1 thang.",
                    DetailedDescription = "Phu hop cho viet noi dung, phan tich tai lieu dai va lap trinh.",
                    Price = 449000m,
                    DiscountPercent = 5,
                    StockQuantity = 90,
                    ImageUrl = "https://sm.pcmag.com/pcmag_uk/review/c/claude/claude_bmhd.jpg",
                    CategoryId = aiCategory.Id,
                    Status = ProductStatus.Active,
                    CreatedAt = now,
                    UpdatedAt = now
                },
                new Product
                {
                    SKU = "ACC-CURSOR-PRO-1M",
                    Name = "Cursor Pro 1 thang",
                    Description = "Tai khoan Cursor Pro dung 1 thang.",
                    DetailedDescription = "Ho tro code voi AI trong IDE, autocomplete va chat voi codebase.",
                    Price = 329000m,
                    DiscountPercent = 0,
                    StockQuantity = 75,
                    ImageUrl = "https://techcrunch.com/wp-content/uploads/2025/07/opengraph-image.png",
                    CategoryId = aiCategory.Id,
                    Status = ProductStatus.Active,
                    CreatedAt = now,
                    UpdatedAt = now
                },
                new Product
                {
                    SKU = "ACC-GEMINI-ADV-1M",
                    Name = "Gemini Advanced 1 thang",
                    Description = "Tai khoan Gemini Advanced dung 1 thang.",
                    DetailedDescription = "Goi AI cua Google cho cong viec va sang tao noi dung.",
                    Price = 359000m,
                    DiscountPercent = 8,
                    StockQuantity = 60,
                    ImageUrl = "https://base.vn/wp-content/uploads/2025/07/gemini.webp",
                    CategoryId = aiCategory.Id,
                    Status = ProductStatus.Active,
                    CreatedAt = now,
                    UpdatedAt = now
                },
                new Product
                {
                    SKU = "ACC-COPILOT-PRO-1M",
                    Name = "GitHub Copilot Pro 1 thang",
                    Description = "Tai khoan Copilot Pro dung 1 thang.",
                    DetailedDescription = "Goi ho tro lap trinh AI cho VS Code va cac IDE pho bien.",
                    Price = 279000m,
                    DiscountPercent = 0,
                    StockQuantity = 80,
                    ImageUrl = "https://support.microsoft.com/images/vi-vn/383609a8-5f5a-4a52-93f4-13eaed3d8e0d",
                    CategoryId = aiCategory.Id,
                    Status = ProductStatus.Active,
                    CreatedAt = now,
                    UpdatedAt = now
                }
            };

            foreach (var seedProduct in seedProducts)
            {
                var existingProduct = context.Products.FirstOrDefault(p => p.SKU == seedProduct.SKU);
                if (existingProduct == null)
                {
                    context.Products.Add(seedProduct);
                    continue;
                }

                existingProduct.Name = seedProduct.Name;
                existingProduct.Description = seedProduct.Description;
                existingProduct.DetailedDescription = seedProduct.DetailedDescription;
                existingProduct.Price = seedProduct.Price;
                existingProduct.DiscountPercent = seedProduct.DiscountPercent;
                existingProduct.StockQuantity = seedProduct.StockQuantity;
                existingProduct.ImageUrl = seedProduct.ImageUrl;
                existingProduct.CategoryId = aiCategory.Id;
                existingProduct.Status = seedProduct.StockQuantity > 0
                    ? ProductStatus.Active
                    : ProductStatus.OutOfStock;
                existingProduct.UpdatedAt = now;
            }
        }
    }
}
