using Core.DTOs.Order;
using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class OrderService : IOderService
    {
        private readonly ShopAccContext _context;
        private readonly IOderRepository _orderRepository;
        private readonly IOderItemService _orderItemService;

        public OrderService(ShopAccContext context, IOderRepository orderRepository, IOderItemService orderItemService)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
            _orderRepository = orderRepository;
            _orderItemService = orderItemService;
        }

        private OrderDto MapToDto(Order order)
        {
            var items = order.OrderItems?.ToList() ?? new List<OrderItem>();
            return new OrderDto
            {
                Id = order.Id,
                UserId = order.UserId,
                TotalAmount = order.TotalAmount,
                Note = order.Note,
                Status = order.Status,
                OrderDate = order.OrderDate,
                CreatedAt = order.CreatedAt,
                Items = items.Select(i => new OrderItemDto
                {
                    Id = i.Id,
                    ProductId = i.ProductId,
                    ProductName = i.Product?.Name ?? string.Empty,
                    UnitPrice = i.UnitPrice,
                    Quantity = i.Quantity,
                    TotalPrice = i.UnitPrice * i.Quantity
                }).ToList()
            };
        }

        public async Task<OrderDto?> GetByIdAsync(int id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return null;
            return MapToDto(order);
        }

        public async Task<List<OrderDto>> GetOrdersByUserIdAsync(int userId)
        {
            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .ToListAsync();

            return orders.Select(MapToDto).ToList();
        }

        public async Task<List<OrderDto>> GetAllAsync()
        {
            var orders = await _context.Orders
                .Include(o => o.OrderItems)
                    .ThenInclude(oi => oi.Product)
                .ToListAsync();

            return orders.Select(MapToDto).ToList();
        }

        public async Task<OrderDto> CreateOrderAsync(CreateOrderDto dto)
        {
            if (dto == null) throw new ArgumentNullException(nameof(dto));
            if (dto.Items == null || dto.Items.Count == 0) throw new ArgumentException("Order must contain at least one item", nameof(dto));

            await using var tx = await _context.Database.BeginTransactionAsync(IsolationLevel.Serializable);
            try
            {
                var user = await _context.Users.FindAsync(dto.UserId);
                if (user == null) throw new InvalidOperationException("User not found");

                var order = new Order
                {
                    UserId = dto.UserId,
                    OrderDate = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow,
                    Status = Core.Enums.OrderStatus.Pending,
                    OrderItems = new List<OrderItem>()
                };

                decimal total = 0m;

                foreach (var it in dto.Items)
                {
                    var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == it.ProductId);
                    if (product == null) throw new InvalidOperationException($"Product {it.ProductId} not found");
                    if (product.StockQuantity < it.Quantity) throw new InvalidOperationException($"Not enough stock for product {product.Name}");

                    product.StockQuantity -= it.Quantity;

                    var orderItem = new OrderItem
                    {
                        ProductId = it.ProductId,
                        Quantity = it.Quantity,
                        UnitPrice = product.Price
                    };

                    order.OrderItems.Add(orderItem);
                    total += orderItem.UnitPrice * orderItem.Quantity;
                }

                order.TotalAmount = total;

                await _context.Orders.AddAsync(order);
                await _context.SaveChangesAsync();

                await tx.CommitAsync();

                var saved = await _context.Orders
                    .Include(o => o.OrderItems)
                        .ThenInclude(oi => oi.Product)
                    .FirstOrDefaultAsync(o => o.Id == order.Id);

                return MapToDto(saved!);
            }
            catch
            {
                await tx.RollbackAsync();
                throw;
            }
        }

        public async Task UpdateAsync(OrderDto dto)
        {
            var order = await _context.Orders.FindAsync(dto.Id) ?? throw new KeyNotFoundException("Order not found");
            order.Note = dto.Note;
            order.Status = dto.Status;
            order.TotalAmount = dto.TotalAmount;
            _context.Orders.Update(order);
            await _context.SaveChangesAsync();
        }

        public async Task DeleteAsync(int id)
        {
            var order = await _context.Orders.FindAsync(id);
            if (order == null) return;
            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();
        }
    }
}
