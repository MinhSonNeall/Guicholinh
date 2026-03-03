using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class ChatService : IChatService
    {
        private readonly IChatConversationRepository _conversationRepo;
        private readonly IChatMessageRepository _messageRepo;

        public ChatService(IChatConversationRepository conversationRepo, IChatMessageRepository messageRepo)
        {
            _conversationRepo = conversationRepo;
            _messageRepo = messageRepo;
        }

        public async Task<ChatConversation> GetOrCreateConversationAsync(int userAId, int userBId)
        {
            var existing = await _conversationRepo.GetByUsersAsync(userAId, userBId);
            if (existing != null) return existing;

            var conv = new ChatConversation { UserAId = userAId, UserBId = userBId };
            return await _conversationRepo.CreateAsync(conv);
        }

        public Task<List<ChatMessage>> GetConversationMessagesAsync(int conversationId)
        {
            return _messageRepo.GetByConversationAsync(conversationId);
        }

        public Task AddMessageAsync(ChatMessage message)
        {
            return _messageRepo.AddAsync(message);
        }

        public Task<int> MarkConversationAsReadAsync(int conversationId, int readerUserId)
        {
            return _messageRepo.MarkAsReadAsync(conversationId, readerUserId);
        }
    }
}
