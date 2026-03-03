using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class CartItemService:ICartItemService
    {
        private readonly ICartItemRepository _cartItemRepository;

        public CartItemService(ICartItemRepository cartItemRepository)
        {
            _cartItemRepository = cartItemRepository ?? throw new ArgumentNullException(nameof(cartItemRepository));
        }

        public async Task IncreaseQuantityAsync(int cartId, int productId, int quantity)
        {
            if (quantity <= 0)
                throw new ArgumentException("Quantity must be greater than 0", nameof(quantity));

            var item = await _cartItemRepository
                .GetByCartAndProductAsync(cartId, productId);

            if (item == null)
                throw new KeyNotFoundException("Cart item not found");

            item.Quantity += quantity;
            await _cartItemRepository.UpdateAsync(item);
        }

        public async Task DecreaseQuantityAsync(int cartId, int productId, int quantity)
        {
            if (quantity <= 0)
                throw new ArgumentException("Quantity must be greater than 0", nameof(quantity));

            var item = await _cartItemRepository
                .GetByCartAndProductAsync(cartId, productId);

            if (item == null)
                throw new KeyNotFoundException("Cart item not found");

            item.Quantity -= quantity;

            if (item.Quantity <= 0)
            {
                await _cartItemRepository.DeleteAsync(item);
            }
            else
            {
                await _cartItemRepository.UpdateAsync(item);
            }
        }

        public async Task RemoveAsync(int cartId, int productId)
        {
            var item = await _cartItemRepository
                .GetByCartAndProductAsync(cartId, productId);

            if (item == null)
                throw new KeyNotFoundException("Cart item not found");

            await _cartItemRepository.DeleteAsync(item);
        }
    }
}
