using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository productRepository;
        private readonly IProductFeedbackService _feedbackService;
        private const long MaxImageFileSize = 5 * 1024 * 1024; // 5 MB
        private static readonly string[] AllowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };

        public ProductService(IProductRepository productRepository, IProductFeedbackService feedbackService)
        {
            this.productRepository = productRepository;
            _feedbackService = feedbackService;
        }

        // Core create logic (validates and persists)
        public async Task AddProductAsync(Product product)
        {
            ValidateProductModel(product);

            // ensure SKU unique
            if (!string.IsNullOrWhiteSpace(product.SKU))
            {
                var existing = await productRepository.GetBySKU(product.SKU);
                if (existing != null)
                    throw new InvalidOperationException("A product with the same SKU already exists.");
            }

            // default image if none provided
            if (string.IsNullOrWhiteSpace(product.ImageUrl))
            {
                product.ImageUrl = "/images/default-product.png";
            }

            product.Status = ProductStatus.Active;
            product.CreatedAt = DateTime.UtcNow;
            product.UpdatedAt = DateTime.UtcNow;

            await productRepository.AddAsync(product);
        }

        // Overload accepts an optional uploaded image; if provided it will be saved and ImageUrl set
        public async Task AddProductAsync(Product product, IFormFile? imageFile)
        {
            if (product == null)
                throw new ArgumentNullException(nameof(product));

            string? savedFilePath = null;

            if (imageFile != null)
            {
                // validate file size
                if (imageFile.Length == 0)
                    throw new ArgumentException("Uploaded image is empty.", nameof(imageFile));
                if (imageFile.Length > MaxImageFileSize)
                    throw new ArgumentException($"Uploaded image exceeds maximum allowed size of {MaxImageFileSize} bytes.", nameof(imageFile));

                var ext = Path.GetExtension(imageFile.FileName).ToLowerInvariant();
                if (string.IsNullOrEmpty(ext) || !AllowedExtensions.Contains(ext))
                    throw new ArgumentException("Unsupported image file type.", nameof(imageFile));

                // save file
                var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
                Directory.CreateDirectory(uploadsFolder);
                var fileName = $"{Guid.NewGuid()}{ext}";
                savedFilePath = Path.Combine(uploadsFolder, fileName);

                await using (var stream = new FileStream(savedFilePath, FileMode.Create))
                {
                    await imageFile.CopyToAsync(stream);
                }

                product.ImageUrl = $"/uploads/{fileName}";
            }

            try
            {
                await AddProductAsync(product);
            }
            catch
            {
                // cleanup saved file if DB insert failed
                if (!string.IsNullOrEmpty(savedFilePath) && File.Exists(savedFilePath))
                {
                    try { File.Delete(savedFilePath); } catch { /* ignore */ }
                }
                throw;
            }
        }

        private void ValidateProductModel(Product product)
        {
            if (product == null) throw new ArgumentNullException(nameof(product));
            if (string.IsNullOrWhiteSpace(product.Name)) throw new ArgumentException("Product name cannot be null or empty");
            if (string.IsNullOrWhiteSpace(product.SKU)) throw new ArgumentException("Product SKU cannot be null or empty");
            if (string.IsNullOrWhiteSpace(product.Description)) throw new ArgumentException("Product description cannot be null or empty");
            if (product.StockQuantity < 0) throw new ArgumentException("Product stock quantity cannot be negative");
            if (product.CategoryId <= 0) throw new ArgumentException("Product must have a valid category");
            if (product.Price < 0) throw new ArgumentException("Product price cannot be negative");
        }

        // Keep legacy SaveProductImage for other callers if needed
        public string SaveProductImage(IFormFile file)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("File is empty", nameof(file));

            var ext = Path.GetExtension(file.FileName).ToLowerInvariant();
            if (string.IsNullOrEmpty(ext) || !AllowedExtensions.Contains(ext))
                throw new ArgumentException("Unsupported file type", nameof(file));

            var uploadsFolder = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads");
            Directory.CreateDirectory(uploadsFolder);

            var fileName = $"{Guid.NewGuid()}{ext}";
            var filePath = Path.Combine(uploadsFolder, fileName);

            using (var stream = System.IO.File.Create(filePath))
            {
                file.CopyTo(stream);
            }

            return $"/uploads/{fileName}";
        }

        public async Task<List<Product>> GetAllActiveProductsAsync()
        {
            var products = await productRepository.GetAllAsync();
            return products.Where(p => p.Status == ProductStatus.Active).ToList();
        }

        public async Task<List<Product>> GetAllOutOfStockProductAsync()
        {
            var products = await productRepository.GetAllAsync();
            return products.Where(p => p.Status == ProductStatus.OutOfStock).ToList();
        }

        public async Task<List<Product>> GetAllProductsAsync()
        {
            return await productRepository.GetAllAsync();
        }

        public async Task<List<Product>> GetAllSoftDeletedProductsAsync()
        {
            var products = await productRepository.GetAllAsync();
            return products.Where(p => p.Status == ProductStatus.IsDeleted).ToList();
        }

        public async Task<Product> GetProductByIdAsync(int id)
        {
            var product = await productRepository.GetByIdAsync(id);
            if (product == null)
            {
                throw new KeyNotFoundException("Product not found");
            }
            return product;
        }

        public async Task<Product> GetProductBySKUAsync(string sku)
        {
            if (string.IsNullOrEmpty(sku))
            {
                throw new ArgumentException("SKU cannot be null or empty");
            }
            var product = await productRepository.GetBySKU(sku);
            if (product == null)
            {
                throw new KeyNotFoundException("Product not found");
            }
            return product;
        }

        public async Task<List<Product>> GetProductsByCategoryAsync(int categoryId)
        {
            return await productRepository.GetProductsByCategoryIdAsync(categoryId);
        }

        public async Task<List<Product>> GetProductsByNameAsync(string name)
        {
            var products = await productRepository.GetAllAsync();
            return products.Where(p => p.Name.Contains(name ?? string.Empty, StringComparison.OrdinalIgnoreCase)).ToList();
        }

        public async Task<List<Product>> GetProductsByPriceRangeAsync(decimal minPrice, decimal maxPrice)
        {
            if (minPrice < 0 || maxPrice < 0)
            {
                throw new ArgumentException("Price cannot be negative");
            }
            if (minPrice > maxPrice)
            {
                throw new ArgumentException("Min price cannot be greater than max price");
            }
            var products = await productRepository.GetAllAsync();
            return products.Where(p => p.Price >= minPrice && p.Price <= maxPrice).ToList();
        }

        public async Task ReActiveProductAsync(int id)
        {
            var product = await productRepository.GetByIdAsync(id);
            if (product == null)
                throw new KeyNotFoundException("Product not found");

            product.Status = ProductStatus.Active;
            product.UpdatedAt = DateTime.UtcNow;
            await productRepository.UpdateAsync(product);
        }

        public async Task SetOutOfStockProductAsync(int id)
        {
            var existingProduct = await productRepository.GetByIdAsync(id);
            if (existingProduct == null)
                throw new KeyNotFoundException("Product not found");

            existingProduct.Status = ProductStatus.OutOfStock;
            existingProduct.UpdatedAt = DateTime.UtcNow;
            await productRepository.UpdateAsync(existingProduct);
        }

        public async Task SoftDeleteProductAsync(int id)
        {
            var existingProduct = await productRepository.GetByIdAsync(id);
            if (existingProduct == null)
                throw new KeyNotFoundException("Product not found");

            existingProduct.Status = ProductStatus.IsDeleted;
            existingProduct.UpdatedAt = DateTime.UtcNow;
            await productRepository.UpdateAsync(existingProduct);
        }

        public async Task UpdateProductAsync(Product product)
        {
            var existingProduct = await productRepository.GetByIdAsync(product.Id);
            if (existingProduct == null)
                throw new KeyNotFoundException("Product not found");

            // Update fields
            existingProduct.Name = product.Name;
            existingProduct.Description = product.Description;
            existingProduct.Price = product.Price;
            existingProduct.ImageUrl = product.ImageUrl;
            existingProduct.StockQuantity = product.StockQuantity;
            existingProduct.CategoryId = product.CategoryId;
            existingProduct.Status = product.Status;
            existingProduct.UpdatedAt = DateTime.UtcNow;
            await productRepository.UpdateAsync(existingProduct);
        }

        // Feedback related methods
        public Task<ProductFeedback> AddFeedbackAsync(ProductFeedback feedback)
        {
            return _feedbackService.AddFeedbackAsync(feedback);
        }

        public Task<List<ProductFeedback>> GetFeedbacksByProductAsync(int productId, int page = 1, int pageSize = 20)
        {
            return _feedbackService.GetFeedbacksByProductAsync(productId, page, pageSize);
        }

        public Task<double> GetAverageRatingAsync(int productId)
        {
            return _feedbackService.GetAverageRatingAsync(productId);
        }

        public Task<List<ProductFeedback>> GetFeedbacksByUserAsync(int userId)
        {
            return _feedbackService.GetFeedbacksByUserAsync(userId);
        }
    }
}
