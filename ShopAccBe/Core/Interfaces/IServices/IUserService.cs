using Core.DTOs;
using Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IUserService
    {
        Task<User> GetByIdAsync(int id);
        Task<User> GetByEmailAsync(string email);
        Task<User> GetByUsernameAsync(string username);
        Task<User> GetByPhoneNumberAsync(string phoneNumber);

        Task<List<User>> GetAllUsersAsync();

        Task<List<User>> GetAllActiveUsersAsync(string roleName);

        Task<List<User>> GetAllInactiveUsersAsync(string roleName);

        Task<UserProfileDto> GetUserProfileAsync(int userId);

        Task<List<UserListDto>> GetUserListsAsync();

        Task UpdateAsync(User user);
        Task ChangeStatusAsync(int userId, bool isActive);
        Task CompleteProfileAsync(int userId, string fullName, string? phone, string password);


    }
}
