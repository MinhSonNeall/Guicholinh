using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IProductFeedbackService
    {
        Task<ProductFeedback> AddFeedbackAsync(ProductFeedback feedback);
        Task<List<ProductFeedback>> GetFeedbacksByProductAsync(int productId, int page = 1, int pageSize = 20);
        Task<double> GetAverageRatingAsync(int productId);
        Task<List<ProductFeedback>> GetFeedbacksByUserAsync(int userId);
        Task UpdateFeedbackAsync(ProductFeedback feedback);
        Task DeleteFeedbackAsync(int id);
    }
}
