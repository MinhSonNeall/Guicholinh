using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ShopAccBe.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CartController : ControllerBase
    {
        private readonly ICartService _cartService;
        private readonly ICartItemService _cartItemService;

        public CartController(ICartService cartService, ICartItemService cartItemService)
        {
            _cartService = cartService;
            _cartItemService = cartItemService;
        }

        private bool IsAdmin()
        {
            return User.IsInRole("Admin");
        }

        private bool IsOwner(int userId)
        {
            var userIdClaim = User.FindFirstValue(ClaimTypes.NameIdentifier);
            return int.TryParse(userIdClaim, out var uid) && uid == userId;
        }

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetCart(int userId)
        {
            if (!IsAdmin() && !IsOwner(userId)) return Forbid();
            var cart = await _cartService.GetCartAsync(userId);
            if (cart == null) return NotFound();
            return Ok(cart);
        }

        [HttpPost("{userId}/items")]
        public async Task<IActionResult> AddToCart(int userId, [FromQuery] int productId, [FromQuery] int quantity)
        {
            if (!IsAdmin() && !IsOwner(userId)) return Forbid();
            try
            {
                await _cartService.AddToCartAsync(userId, productId, quantity);
                return Ok(new { message = "Item added to cart." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{userId}/items/{productId}/{quantity}")]
        public async Task<IActionResult> UpdateQuantity(int userId, int productId, int quantity)
        {
            if (!IsAdmin() && !IsOwner(userId)) return Forbid();
            try
            {
                await _cartService.UpdateQuantityAsync(userId, productId, quantity);
                return Ok(new { message = "Quantity updated." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{userId}/items/{productId}")]
        public async Task<IActionResult> RemoveFromCart(int userId, int productId)
        {
            if (!IsAdmin() && !IsOwner(userId)) return Forbid();
            try
            {
                await _cartService.RemoveFromCartAsync(userId, productId);
                return Ok(new { message = "Item removed from cart." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{userId}/clear")]
        public async Task<IActionResult> ClearCart(int userId)
        {
            if (!IsAdmin() && !IsOwner(userId)) return Forbid();
            try
            {
                await _cartService.ClearCartAsync(userId);
                return Ok(new { message = "Cart cleared." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
