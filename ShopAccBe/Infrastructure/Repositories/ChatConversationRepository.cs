using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class ChatConversationRepository : IChatConversationRepository
    {
        private readonly ShopAccContext _context;
        public ChatConversationRepository(ShopAccContext context)
        {
            _context = context;
        }

        public async Task<ChatConversation?> GetByUsersAsync(int userAId, int userBId)
        {
            return await _context.ChatConversations
                .FirstOrDefaultAsync(c => (c.UserAId == userAId && c.UserBId == userBId) || (c.UserAId == userBId && c.UserBId == userAId));
        }

        public async Task<ChatConversation> CreateAsync(ChatConversation conversation)
        {
            _context.ChatConversations.Add(conversation);
            await _context.SaveChangesAsync();
            return conversation;
        }

        public async Task<List<ChatConversation>> GetForUserAsync(int userId)
        {
            return await _context.ChatConversations
                .Where(c => c.UserAId == userId || c.UserBId == userId)
                .ToListAsync();
        }

        public async Task UpdateAsync(ChatConversation conversation)
        {
            _context.ChatConversations.Update(conversation);
            await _context.SaveChangesAsync();
        }
    }
}
