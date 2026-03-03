using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Entities
{
    public class ChatMessage
    {
        public int Id { get; set; }
        public int FromUserId { get; set; }
        public User FromUser { get; set; } = null!;
        public int ToUserId { get; set; }
        public User ToUser { get; set; } = null!;
        public string Content { get; set; } = string.Empty;
        public DateTime SentAt { get; set; }
        public bool IsRead { get; set; } = false;

        // Foreign key to ChatConversation
        public int ChatConversationId { get; set; }
        public ChatConversation ChatConversation { get; set; }
    }
}
