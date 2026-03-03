using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IChatMessageRepository
    {
        Task AddAsync(ChatMessage message);
        Task<List<ChatMessage>> GetByConversationAsync(int conversationId);
        Task<int> MarkAsReadAsync(int conversationId, int readerUserId);
    }
}
