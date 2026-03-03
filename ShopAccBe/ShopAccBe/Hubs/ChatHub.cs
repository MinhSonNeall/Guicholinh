using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace ShopAccBe.Hubs
{
    [Authorize]
    public class ChatHub : Hub
    {
        private readonly IChatService _chatService;
        private readonly IUserRepository _userRepository;
        private readonly IChatConversationRepository _conversationRepository;

        public ChatHub(
            IChatService chatService,
            IUserRepository userRepository,
            IChatConversationRepository conversationRepository)
        {
            _chatService = chatService;
            _userRepository = userRepository;
            _conversationRepository = conversationRepository;
        }

        public async Task JoinConversation(int otherUserId)
        {
            var uid = GetCurrentUserId();
            if (uid == null) return;

            var conv = await _chatService.GetOrCreateConversationAsync(uid.Value, otherUserId);
            var groupName = $"conversation-{conv.Id}";
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
        }

        public async Task<object> GetConversationBootstrap(int? otherUserId = null)
        {
            var uid = GetCurrentUserId();
            if (uid == null)
                throw new HubException("Unauthorized.");

            var allUsers = await _userRepository.GetAllAsync();
            var currentUser = allUsers.FirstOrDefault(u => u.Id == uid.Value);
            if (currentUser == null)
                throw new HubException("Current user not found.");

            var isCurrentUserAdmin = IsAdmin(currentUser.Role?.RoleName);
            var userConversations = await _conversationRepository.GetForUserAsync(uid.Value);
            Core.Entities.User? otherUser = null;
            ChatConversation? conversation = null;

            // If caller explicitly selected who to chat with, honor it.
            if (otherUserId.HasValue && otherUserId.Value != uid.Value)
            {
                otherUser = allUsers.FirstOrDefault(u => u.Id == otherUserId.Value);
                if (otherUser != null)
                {
                    conversation = await _chatService.GetOrCreateConversationAsync(uid.Value, otherUser.Id);
                }
            }

            // Otherwise prefer the latest existing conversation so page reload keeps history.
            if (otherUser == null || conversation == null)
            {
                var latestConversation = userConversations
                    .OrderByDescending(c => c.LastMessageAt)
                    .ThenByDescending(c => c.Id)
                    .FirstOrDefault();

                if (latestConversation != null)
                {
                    var otherUserIdFromConversation =
                        latestConversation.UserAId == uid.Value
                            ? latestConversation.UserBId
                            : latestConversation.UserAId;

                    otherUser = allUsers.FirstOrDefault(u => u.Id == otherUserIdFromConversation);
                    conversation = latestConversation;
                }
            }

            // No existing conversation yet: choose default counterparty by role and create one.
            if (otherUser == null || conversation == null)
            {
                if (isCurrentUserAdmin)
                {
                    otherUser = allUsers
                        .Where(u => u.Id != uid.Value && !IsAdmin(u.Role?.RoleName))
                        .OrderByDescending(u => u.CreatedAt)
                        .FirstOrDefault();
                }
                else
                {
                    otherUser = allUsers
                        .Where(u => u.Id != uid.Value && IsAdmin(u.Role?.RoleName))
                        .OrderBy(u => u.Id)
                        .FirstOrDefault();
                }

                if (otherUser != null)
                {
                    conversation = await _chatService.GetOrCreateConversationAsync(uid.Value, otherUser.Id);
                }
            }

            if (otherUser == null || conversation == null)
                throw new HubException("No chat user available.");

            var groupName = $"conversation-{conversation.Id}";
            await Groups.AddToGroupAsync(Context.ConnectionId, groupName);
            await _chatService.MarkConversationAsReadAsync(conversation.Id, uid.Value);

            var messages = await _chatService.GetConversationMessagesAsync(conversation.Id);

            return new
            {
                conversationId = conversation.Id,
                otherUser = new
                {
                    id = otherUser.Id,
                    name = string.IsNullOrWhiteSpace(otherUser.FullName)
                        ? (!string.IsNullOrWhiteSpace(otherUser.UserName) ? otherUser.UserName : otherUser.Email)
                        : otherUser.FullName,
                    avatar = otherUser.AvatarUrl,
                    role = IsAdmin(otherUser.Role?.RoleName) ? "Admin" : "Customer"
                },
                messages = messages.Select(m => new
                {
                    id = m.Id,
                    conversationId = m.ChatConversationId,
                    senderId = m.FromUserId,
                    content = m.Content,
                    timestamp = m.SentAt,
                    isRead = m.IsRead,
                    // Legacy fields for older frontend builds
                    fromUserId = m.FromUserId,
                    text = m.Content,
                    sentAt = m.SentAt
                }).ToList()
            };
        }

        public async Task<object> GetAdminConversationList()
        {
            var uid = GetCurrentUserId();
            if (uid == null)
                throw new HubException("Unauthorized.");

            var allUsers = await _userRepository.GetAllAsync();
            var currentUser = allUsers.FirstOrDefault(u => u.Id == uid.Value);
            if (currentUser == null)
                throw new HubException("Current user not found.");

            if (!IsAdmin(currentUser.Role?.RoleName))
                throw new HubException("Forbidden.");

            var conversations = await _conversationRepository.GetForUserAsync(uid.Value);
            var summaries = new List<object>();

            foreach (var conversation in conversations
                .OrderByDescending(c => c.LastMessageAt)
                .ThenByDescending(c => c.Id))
            {
                var otherUserId = conversation.UserAId == uid.Value
                    ? conversation.UserBId
                    : conversation.UserAId;

                var otherUser = allUsers.FirstOrDefault(u => u.Id == otherUserId);
                if (otherUser == null)
                    continue;

                var messages = await _chatService.GetConversationMessagesAsync(conversation.Id);
                var lastMessage = messages.LastOrDefault();
                var unreadCount = messages.Count(m => m.ToUserId == uid.Value && !m.IsRead);

                summaries.Add(new
                {
                    conversationId = conversation.Id,
                    otherUser = new
                    {
                        id = otherUser.Id,
                        name = string.IsNullOrWhiteSpace(otherUser.FullName)
                            ? (!string.IsNullOrWhiteSpace(otherUser.UserName) ? otherUser.UserName : otherUser.Email)
                            : otherUser.FullName,
                        avatar = otherUser.AvatarUrl,
                        role = IsAdmin(otherUser.Role?.RoleName) ? "Admin" : "Customer"
                    },
                    lastMessage = lastMessage == null
                        ? null
                        : new
                        {
                            id = lastMessage.Id,
                            conversationId = lastMessage.ChatConversationId,
                            senderId = lastMessage.FromUserId,
                            content = lastMessage.Content,
                            timestamp = lastMessage.SentAt,
                            isRead = lastMessage.IsRead,
                            // Legacy fields for older frontend builds
                            fromUserId = lastMessage.FromUserId,
                            text = lastMessage.Content,
                            sentAt = lastMessage.SentAt
                        },
                    lastMessageAt = lastMessage?.SentAt ?? conversation.LastMessageAt,
                    unreadCount
                });
            }

            return summaries;
        }

        public async Task LeaveConversation(int conversationId)
        {
            var groupName = $"conversation-{conversationId}";
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, groupName);
        }

        public async Task MarkConversationAsRead(int conversationId)
        {
            var uid = GetCurrentUserId();
            if (uid == null)
                throw new HubException("Unauthorized.");

            var allowedConversations = await _conversationRepository.GetForUserAsync(uid.Value);
            if (!allowedConversations.Any(c => c.Id == conversationId))
                throw new HubException("Conversation not found.");

            await _chatService.MarkConversationAsReadAsync(conversationId, uid.Value);
        }

        public async Task SendMessageToConversation(int conversationId, string text)
        {
            var uid = GetCurrentUserId();
            if (uid == null) return;

            var content = (text ?? string.Empty).Trim();
            if (string.IsNullOrWhiteSpace(content))
                return;

            var allowedConversations = await _conversationRepository.GetForUserAsync(uid.Value);
            var conversation = allowedConversations.FirstOrDefault(c => c.Id == conversationId);
            if (conversation == null)
                throw new HubException("Conversation not found.");

            var toUserId = conversation.UserAId == uid.Value ? conversation.UserBId : conversation.UserAId;

            var message = new ChatMessage
            {
                ChatConversationId = conversationId,
                FromUserId = uid.Value,
                ToUserId = toUserId,
                Content = content,
                SentAt = System.DateTime.UtcNow
            };

            await _chatService.AddMessageAsync(message);
            conversation.LastMessageAt = message.SentAt;
            await _conversationRepository.UpdateAsync(conversation);

            var groupName = $"conversation-{conversationId}";
            var payload = new
            {
                id = message.Id,
                conversationId,
                senderId = uid.Value,
                content = content,
                timestamp = message.SentAt,
                isRead = message.IsRead,
                // Legacy fields for older frontend builds
                fromUserId = uid.Value,
                text = content,
                sentAt = message.SentAt
            };

            await Clients.Group(groupName).SendAsync("ReceiveMessage", payload);
            await Clients.Group($"user-{toUserId}").SendAsync("ReceiveMessage", payload);
        }

        public override async Task OnConnectedAsync()
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
            }

            await base.OnConnectedAsync();
        }

        public override async Task OnDisconnectedAsync(System.Exception? exception)
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!string.IsNullOrEmpty(userId))
            {
                await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user-{userId}");
            }

            await base.OnDisconnectedAsync(exception);
        }

        private int? GetCurrentUserId()
        {
            var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userId, out var uid) ? uid : null;
        }

        private static bool IsAdmin(string? roleName)
        {
            return string.Equals(roleName, "Admin", StringComparison.OrdinalIgnoreCase);
        }
    }
}
