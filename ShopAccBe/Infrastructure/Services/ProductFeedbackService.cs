using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class ProductFeedbackService : IProductFeedbackService
    {
        private readonly IProductFeedbackRepository _repo;
        private readonly IProductRepository _productRepo;
        private readonly IUserRepository _userRepo;

        public ProductFeedbackService(IProductFeedbackRepository repo, IProductRepository productRepo, IUserRepository userRepo)
        {
            _repo = repo ?? throw new ArgumentNullException(nameof(repo));
            _productRepo = productRepo ?? throw new ArgumentNullException(nameof(productRepo));
            _userRepo = userRepo ?? throw new ArgumentNullException(nameof(userRepo));
        }

        public async Task<ProductFeedback> AddFeedbackAsync(ProductFeedback feedback)
        {
            if (feedback == null) throw new ArgumentNullException(nameof(feedback));
            if (feedback.Rating < 1 || feedback.Rating > 5) throw new ArgumentException("Rating must be between 1 and 5", nameof(feedback));

            var product = await _productRepo.GetByIdAsync(feedback.ProductId);
            if (product == null) throw new KeyNotFoundException("Product not found");

            var user = await _userRepo.GetByIdAsync(feedback.UserId);
            if (user == null) throw new KeyNotFoundException("User not found");

            feedback.CreatedAt = DateTime.UtcNow;
            await _repo.AddAsync(feedback);
            return feedback;
        }

        public Task DeleteFeedbackAsync(int id)
        {
            return _repo.DeleteAsync(new ProductFeedback { Id = id });
        }

        public Task<List<ProductFeedback>> GetFeedbacksByProductAsync(int productId, int page = 1, int pageSize = 20)
        {
            return _repo.GetByProductIdAsync(productId, page, pageSize);
        }

        public Task<List<ProductFeedback>> GetFeedbacksByUserAsync(int userId)
        {
            return _repo.GetByUserIdAsync(userId);
        }

        public Task<double> GetAverageRatingAsync(int productId)
        {
            return _repo.GetAverageRatingAsync(productId);
        }

        public async Task UpdateFeedbackAsync(ProductFeedback feedback)
        {
            var existing = await _repo.GetByIdAsync(feedback.Id);
            if (existing == null) throw new KeyNotFoundException("Feedback not found");

            existing.Rating = feedback.Rating;
            existing.Comment = feedback.Comment;
            existing.UpdatedAt = DateTime.UtcNow;

            await _repo.UpdateAsync(existing);
        }
    }
}
