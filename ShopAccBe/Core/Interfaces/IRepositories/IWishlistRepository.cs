using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IWishlistRepository
    {
        Task<List<WishlistItem>> GetByUserIdAsync(int userId);
        Task<WishlistItem?> GetByUserAndProductAsync(int userId, int productId);
        Task AddAsync(WishlistItem item);
        Task DeleteAsync(WishlistItem item);
        Task DeleteAllByUserIdAsync(int userId);
    }
}
