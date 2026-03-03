using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IChatConversationRepository
    {
        Task<ChatConversation?> GetByUsersAsync(int userAId, int userBId);
        Task<ChatConversation> CreateAsync(ChatConversation conversation);
        Task<List<ChatConversation>> GetForUserAsync(int userId);
        Task UpdateAsync(ChatConversation conversation);
    }
}
