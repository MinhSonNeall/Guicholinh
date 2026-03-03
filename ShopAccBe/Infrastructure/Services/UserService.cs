using Core.DTOs;
using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class UserService :IUserService
    {
        private readonly IUserRepository _userRepository;

        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public Task<User> GetByIdAsync(int id)
        {
            return _userRepository.GetByIdAsync(id);
        }

        public Task<User> GetByUsernameAsync(string username)
        {
            return _userRepository.GetByUsernameAsync(username);
        }

        public  Task<User> GetByEmailAsync(string email)
        {
            return  _userRepository.GetByEmailAsync(email);
        }
         
        public Task<User> GetByPhoneNumberAsync(string phoneNumber)
        {
            return _userRepository.GetByPhoneNumberAsync(phoneNumber);
        }

        public async Task<List<User>> GetAllUsersAsync()
        {
            return await _userRepository.GetAllAsync();
        }

        public async Task<List<User>> GetAllActiveUsersAsync(string roleName)
        {
            return await _userRepository.GetByStatusAsync(UserStatus.Active);
        }

        public async Task<List<User>> GetAllInactiveUsersAsync(string roleName)
        {
            return await _userRepository.GetByStatusAsync(UserStatus.Inactive);
        }

        public async Task UpdateAsync(User user)
        {
            var existing = await _userRepository.GetByIdAsync(user.Id);
            if (existing == null)
                throw new KeyNotFoundException("User not found");

            existing.FullName = user.FullName;
            existing.Phone = user.Phone;
            existing.RoleId = user.RoleId;

            await _userRepository.UpdateAsync(existing);
        }

        public async Task ChangeStatusAsync(int userId, bool isActive)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
                throw new KeyNotFoundException("User not found");

            user.Status = isActive ? UserStatus.Active : UserStatus.Inactive;

            await _userRepository.UpdateAsync(user);
        }

        public async Task CompleteProfileAsync(int userId, string fullName, string? phone, string password)
        {
            var user = await _userRepository.GetByIdAsync(userId);
            if (user == null)
                throw new KeyNotFoundException("User not found");

            user.FullName = fullName;
            user.Phone = phone;
            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
            user.ProfileCompleted = true;

            await _userRepository.UpdateAsync(user);
        }

        public async Task<UserProfileDto> GetUserProfileAsync(int userId)
        {
            var user = await _userRepository.GetByIdAsync(userId);

            if (user == null)
                return null;

            return new UserProfileDto
            {
                Id = user.Id,
                UserName = user.UserName,
               
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
              
            };
        }

        public Task<List<UserListDto>> GetUserListsAsync()
        {
            throw new NotImplementedException();
        }
    }
}
