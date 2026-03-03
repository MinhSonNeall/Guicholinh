using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IWishlistService
    {
        Task<List<WishlistItem>> GetWishlistAsync(int userId);
        Task AddToWishlistAsync(int userId, int productId);
        Task RemoveFromWishlistAsync(int userId, int productId);
        Task ClearWishlistAsync(int userId);
        Task<bool> IsInWishlistAsync(int userId, int productId);
    }
}
