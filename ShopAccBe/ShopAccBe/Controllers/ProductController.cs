using Core.Entities;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ShopAccBe.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : Controller
    {
        private readonly IProductService _productService;

        public ProductController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllActiveProducts()
        {
            var products = await _productService.GetAllActiveProductsAsync();
            return Ok(products);
        }

        [HttpGet("getproduct{id:int}")]
        public async Task<IActionResult> GetProductById(int id)
        {
            var product = await _productService.GetProductByIdAsync(id);
            return product == null ? NotFound() : Ok(product);
        }

        [HttpGet("getbysku/{sku}")]
        public async Task<IActionResult> GetProductBySKU(string sku)
        {
            var product = await _productService.GetProductBySKUAsync(sku);
            return product == null ? NotFound() : Ok(product);
        }

        [HttpGet("category/{categoryId:int}")]
        public async Task<IActionResult> GetProductsByCategory(int categoryId)
        {
            var products = await _productService.GetProductsByCategoryAsync(categoryId);
            return Ok(products);
        }

        [HttpGet("searchbyname")]
        public async Task<IActionResult> GetProductsByName([FromQuery] string name)
        {
            var products = await _productService.GetProductsByNameAsync(name);
            return Ok(products);
        }

        [HttpGet("price")]
        public async Task<IActionResult> GetProductsByPriceRange([FromQuery] decimal minPrice, [FromQuery] decimal maxPrice)
        {
            var products = await _productService.GetProductsByPriceRangeAsync(minPrice, maxPrice);
            return Ok(products);
        }

        // --- Product feedback endpoints ---
        public class CreateFeedbackRequest
        {
            public int Rating { get; set; }
            public string? Comment { get; set; }
        }

        [Authorize]
        [HttpPost("{productId:int}/feedback")]
        public async Task<IActionResult> AddFeedback(int productId, [FromBody] CreateFeedbackRequest request)
        {
            if (request == null) return BadRequest();
            if (request.Rating < 1 || request.Rating > 5) return BadRequest(new { message = "Rating must be between 1 and 5" });

            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userIdClaim)) return Unauthorized();
            if (!int.TryParse(userIdClaim, out var userId)) return Unauthorized();

            var feedback = new ProductFeedback
            {
                ProductId = productId,
                UserId = userId,
                Rating = request.Rating,
                Comment = request.Comment,
                CreatedAt = DateTime.UtcNow
            };

            try
            {
                var created = await _productService.AddFeedbackAsync(feedback);
                return CreatedAtAction(nameof(GetFeedbacksByProduct), new { productId = created.ProductId }, created);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("feedbacks/{productId:int}")]
        public async Task<IActionResult> GetFeedbacksByProduct(int productId, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
        {
            var feedbacks = await _productService.GetFeedbacksByProductAsync(productId, page, pageSize);
            return Ok(feedbacks);
        }

        [HttpGet("rating/{productId:int}")]
        public async Task<IActionResult> GetAverageRating(int productId)
        {
            var avg = await _productService.GetAverageRatingAsync(productId);
            return Ok(new { productId, averageRating = avg });
        }

        [Authorize]
        [HttpGet("feedbacks/user/{userId:int}")]
        public async Task<IActionResult> GetFeedbacksByUser(int userId)
        {
            var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin && (callerId == null || !int.TryParse(callerId, out var cid) || cid != userId))
                return Forbid();

            var feedbacks = await _productService.GetFeedbacksByUserAsync(userId);
            return Ok(feedbacks);
        }

        [Authorize(Roles = "Admin")]
        [HttpPost("add")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> AddProduct([FromForm] Product product, IFormFile? imageFile)
        {
            if (product == null) return BadRequest(new { message = "Product data is required." });

            // If no image file and no ImageUrl provided -> reject
            if (imageFile == null && string.IsNullOrWhiteSpace(product.ImageUrl))
            {
                return BadRequest(new { message = "Either upload an image file or provide an ImageUrl." });
            }

            if (imageFile != null)
            {
                // pass file to service which saves and sets ImageUrl
                await _productService.AddProductAsync(product, imageFile);
            }
            else
            {
                await _productService.AddProductAsync(product);
            }

            return Ok(new { message = "Product added successfully." });
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("updateproduct")]
        public async Task<IActionResult> UpdateProduct([FromBody] Product product)
        {
            try
            {
                await _productService.UpdateProductAsync(product);
                return Ok(new { message = "Product updated successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Product not found." });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("getallsoftdeleted")]
        public async Task<IActionResult> GetAllSoftDeletedProducts()
        {
            var products = await _productService.GetAllSoftDeletedProductsAsync();
            return Ok(products);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("getalloutofstock")]
        public async Task<IActionResult> GetAllOutOfStockProducts()
        {
            var products = await _productService.GetAllOutOfStockProductAsync();
            return Ok(products);
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("getallproducts")]
        public async Task<IActionResult> GetAllProducts()
        {
            var products = await _productService.GetAllProductsAsync();
            return Ok(products);
        }

        [Authorize(Roles = "Admin")]
        [HttpDelete("softdelete/{id:int}")]
        public async Task<IActionResult> SoftDeleteProduct(int id)
        {
            try
            {
                await _productService.SoftDeleteProductAsync(id);
                return Ok(new { message = "Product soft-deleted successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Product not found." });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("setoutofstock/{id:int}")]
        public async Task<IActionResult> SetOutOfStockProduct(int id)
        {
            try
            {
                await _productService.SetOutOfStockProductAsync(id);
                return Ok(new { message = "Product set to out of stock successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Product not found." });
            }
        }

        [Authorize(Roles = "Admin")]
        [HttpPut("reactive/{id:int}")]
        public async Task<IActionResult> ReActiveProduct(int id)
        {
            try
            {
                await _productService.ReActiveProductAsync(id);
                return Ok(new { message = "Product re-activated successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Product not found." });
            }
        }
    }
}
