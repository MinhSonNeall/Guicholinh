using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Entities
{
    public class RefreshToken
    {
        public int Id { get; set; }

        // 🔐 hash của refresh token
        public string TokenHash { get; set; } = string.Empty;

        public DateTime ExpiresAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public string CreatedByIp { get; set; } = string.Empty;

        public DateTime? RevokedAt { get; set; }
        public string? RevokedByIp { get; set; }

        // dùng cho rotation
        public string? ReplacedByTokenHash { get; set; }

        public bool IsExpired => DateTime.UtcNow >= ExpiresAt;
        public bool IsActive => RevokedAt == null && !IsExpired;

        // FK
        public int UserId { get; set; }
        public User User { get; set; } = null!;
    }
}
