using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IProductFeedbackRepository
    {
        Task<ProductFeedback> GetByIdAsync(int id);
        Task<List<ProductFeedback>> GetByProductIdAsync(int productId, int page = 1, int pageSize = 20);
        Task<List<ProductFeedback>> GetByUserIdAsync(int userId);
        Task AddAsync(ProductFeedback feedback);
        Task UpdateAsync(ProductFeedback feedback);
        Task DeleteAsync(ProductFeedback feedback);
        Task<double> GetAverageRatingAsync(int productId);
    }
}
