using Core.Entities;
using Core.Interfaces.IServices;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class OderItemService : IOderItemService
    {
        private readonly ShopAccContext _context;

        public OderItemService(ShopAccContext context)
        {
            _context = context;
        }

        public async Task AddRangeAsync(List<OrderItem> orderItems)
        {
            if (orderItems == null || orderItems.Count == 0)
                return;

            await _context.OrderItems.AddRangeAsync(orderItems);
            await _context.SaveChangesAsync();
        }

        public async Task<List<OrderItem>> GetOrderItemsByOrderIdAsync(int orderId)
        {
            return await _context.OrderItems
                .Where(oi => oi.OrderId == orderId)
                .Include(oi => oi.Product)
                .ToListAsync();
        }
    }
}
