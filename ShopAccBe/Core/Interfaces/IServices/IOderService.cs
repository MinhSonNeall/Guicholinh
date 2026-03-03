using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Core.DTOs.Order;

namespace Core.Interfaces.IServices
{
    public interface IOderService
    {
        Task<OrderDto?> GetByIdAsync(int id);
        Task<List<OrderDto>> GetOrdersByUserIdAsync(int userId);
        Task<List<OrderDto>> GetAllAsync();
        Task<OrderDto> CreateOrderAsync(CreateOrderDto dto);
        Task UpdateAsync(OrderDto dto);
        Task DeleteAsync(int id);
    }
}
