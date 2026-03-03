using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class ChatMessageRepository : IChatMessageRepository
    {
        private readonly ShopAccContext _context;
        public ChatMessageRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task AddAsync(ChatMessage message)
        {
            _context.ChatMessages.Add(message);
            await _context.SaveChangesAsync();
        }

        public async Task<List<ChatMessage>> GetByConversationAsync(int conversationId)
        {
            return await _context.ChatMessages
                .Where(m => m.ChatConversationId == conversationId)
                .OrderBy(m => m.SentAt)
                .ToListAsync();
        }

        public async Task<int> MarkAsReadAsync(int conversationId, int readerUserId)
        {
            var unreadMessages = await _context.ChatMessages
                .Where(m => m.ChatConversationId == conversationId &&
                            m.ToUserId == readerUserId &&
                            !m.IsRead)
                .ToListAsync();

            if (unreadMessages.Count == 0)
            {
                return 0;
            }

            foreach (var message in unreadMessages)
            {
                message.IsRead = true;
            }

            await _context.SaveChangesAsync();
            return unreadMessages.Count;
        }
    }
}
