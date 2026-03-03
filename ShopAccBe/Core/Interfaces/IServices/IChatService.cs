using Core.Entities;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IChatService
    {
        Task<ChatConversation> GetOrCreateConversationAsync(int userAId, int userBId);
        Task<List<ChatMessage>> GetConversationMessagesAsync(int conversationId);
        Task AddMessageAsync(ChatMessage message);
        Task<int> MarkConversationAsReadAsync(int conversationId, int readerUserId);
    }
}
