using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface ICartItemService
    {
        Task IncreaseQuantityAsync(int cartId, int productId, int quantity);
        Task DecreaseQuantityAsync(int cartId, int productId, int quantity);
        Task RemoveAsync(int cartId, int productId);
    }
}
