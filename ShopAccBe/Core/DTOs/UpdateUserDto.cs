using Core.Enums;

namespace Core.DTOs
{
    public class UpdateUserDto
    {
        public int Id { get; set; }
        public string? UserName { get; set; }
        public string? FullName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public int? RoleId { get; set; }
        public UserStatus? Status { get; set; }
    }
}
