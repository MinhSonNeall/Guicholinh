using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class WishlistService : IWishlistService
    {
        private readonly IWishlistRepository _wishlistRepository;
        private readonly IProductRepository _productRepository;

        public WishlistService(IWishlistRepository wishlistRepository, IProductRepository productRepository)
        {
            _wishlistRepository = wishlistRepository ?? throw new ArgumentNullException(nameof(wishlistRepository));
            _productRepository = productRepository ?? throw new ArgumentNullException(nameof(productRepository));
        }

        public async Task<List<WishlistItem>> GetWishlistAsync(int userId)
        {
            return await _wishlistRepository.GetByUserIdAsync(userId);
        }

        public async Task AddToWishlistAsync(int userId, int productId)
        {
            var product = await _productRepository.GetByIdAsync(productId);
            if (product == null)
                throw new KeyNotFoundException("Product not found");

            var existing = await _wishlistRepository.GetByUserAndProductAsync(userId, productId);
            if (existing != null)
                return; // Already in wishlist, no-op

            var item = new WishlistItem
            {
                UserId = userId,
                ProductId = productId
            };

            await _wishlistRepository.AddAsync(item);
        }

        public async Task RemoveFromWishlistAsync(int userId, int productId)
        {
            var item = await _wishlistRepository.GetByUserAndProductAsync(userId, productId);
            if (item == null)
                throw new KeyNotFoundException("Product not found in wishlist");

            await _wishlistRepository.DeleteAsync(item);
        }

        public async Task ClearWishlistAsync(int userId)
        {
            await _wishlistRepository.DeleteAllByUserIdAsync(userId);
        }

        public async Task<bool> IsInWishlistAsync(int userId, int productId)
        {
            var item = await _wishlistRepository.GetByUserAndProductAsync(userId, productId);
            return item != null;
        }
    }
}
