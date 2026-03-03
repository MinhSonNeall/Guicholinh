using Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IOderItemService
    {
        Task AddRangeAsync(List<OrderItem> orderItems);
        Task<List<OrderItem>> GetOrderItemsByOrderIdAsync(int orderId);
    }
}
