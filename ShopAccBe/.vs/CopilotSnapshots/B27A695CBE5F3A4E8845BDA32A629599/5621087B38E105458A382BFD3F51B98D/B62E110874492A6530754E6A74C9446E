using Core.Entities;
using Microsoft.AspNetCore.Http;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IProductService
    {
        Task<List<Product>> GetAllProductsAsync();
        Task<List<Product>> GetAllActiveProductsAsync();
        Task<List<Product>> GetAllSoftDeletedProductsAsync();
        Task<List<Product>> GetAllOutOfStockProductAsync();
        Task<List<Product>> GetProductsByNameAsync(string name);
        Task<List<Product>> GetProductsByPriceRangeAsync(decimal minPrice, decimal maxPrice);
        Task<List<Product>> GetProductsByCategoryAsync(int categoryId);
        Task<Product> GetProductBySKUAsync(string sku);
        Task<Product> GetProductByIdAsync(int id);

        // Create product. imageFile is optional: if provided service will save and set ImageUrl; otherwise ImageUrl from product or default will be used.
        Task AddProductAsync(Product product);
        Task AddProductAsync(Product product, IFormFile? imageFile);


        Task UpdateProductAsync(Product product);
        Task SoftDeleteProductAsync(int id);
        Task SetOutOfStockProductAsync(int id);
        Task ReActiveProductAsync(int id);

        // Product feedback related
        Task<ProductFeedback> AddFeedbackAsync(ProductFeedback feedback);
        Task<List<ProductFeedback>> GetFeedbacksByProductAsync(int productId, int page = 1, int pageSize = 20);
        Task<double> GetAverageRatingAsync(int productId);
        Task<List<ProductFeedback>> GetFeedbacksByUserAsync(int userId);
    }
}
