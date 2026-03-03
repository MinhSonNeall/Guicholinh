using Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Core.Enums;

namespace Core.Interfaces.IRepositories
{
    public interface IUserRepository
    {
        Task<User> GetByIdAsync(int id);
        Task<User> GetByEmailAsync(string email);

        Task<User> GetByUsernameAsync(string username);

        Task<User> GetByPhoneNumberAsync(string phoneNumber);

        Task<List<User>> GetAllAsync();

        Task<List<User>> GetByStatusAsync(UserStatus status);

        Task AddAsync(User user);

        Task UpdateAsync(User user);

  
    }
}
