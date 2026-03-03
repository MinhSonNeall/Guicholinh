using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ShopAccBe.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class WishlistController : ControllerBase
    {
        private readonly IWishlistService _wishlistService;

        public WishlistController(IWishlistService wishlistService)
        {
            _wishlistService = wishlistService;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdClaim, out var userId))
                return userId;

            throw new UnauthorizedAccessException("User ID not found in token");
        }

        /// <summary>
        /// Get all wishlist items for the current user
        /// </summary>
        [HttpGet]
        public async Task<IActionResult> GetWishlist()
        {
            var userId = GetCurrentUserId();
            var items = await _wishlistService.GetWishlistAsync(userId);

            var result = items.Select(w => new
            {
                w.Id,
                w.ProductId,
                w.CreatedAt,
                Product = w.Product == null ? null : new
                {
                    w.Product.Id,
                    w.Product.SKU,
                    w.Product.Name,
                    w.Product.Description,
                    w.Product.Price,
                    w.Product.ImageUrl,
                    w.Product.StockQuantity,
                    w.Product.CategoryId,
                    Status = w.Product.Status.ToString(),
                    w.Product.CreatedAt,
                    w.Product.UpdatedAt
                }
            });

            return Ok(result);
        }

        /// <summary>
        /// Add a product to wishlist
        /// </summary>
        [HttpPost("{productId}")]
        public async Task<IActionResult> AddToWishlist(int productId)
        {
            try
            {
                var userId = GetCurrentUserId();
                await _wishlistService.AddToWishlistAsync(userId, productId);
                return Ok(new { message = "Product added to wishlist." });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Remove a product from wishlist
        /// </summary>
        [HttpDelete("{productId}")]
        public async Task<IActionResult> RemoveFromWishlist(int productId)
        {
            try
            {
                var userId = GetCurrentUserId();
                await _wishlistService.RemoveFromWishlistAsync(userId, productId);
                return Ok(new { message = "Product removed from wishlist." });
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Clear all wishlist items
        /// </summary>
        [HttpDelete]
        public async Task<IActionResult> ClearWishlist()
        {
            try
            {
                var userId = GetCurrentUserId();
                await _wishlistService.ClearWishlistAsync(userId);
                return Ok(new { message = "Wishlist cleared." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        /// <summary>
        /// Check if a product is in wishlist
        /// </summary>
        [HttpGet("check/{productId}")]
        public async Task<IActionResult> CheckWishlist(int productId)
        {
            var userId = GetCurrentUserId();
            var isInWishlist = await _wishlistService.IsInWishlistAsync(userId, productId);
            return Ok(new { isInWishlist });
        }
    }
}
