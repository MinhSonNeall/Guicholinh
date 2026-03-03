using Core.Entities;
using Core.Enums;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class UserRepositoy : IUserRepository
    {
        private readonly ShopAccContext _context;

        public UserRepositoy(ShopAccContext context)
        {
            _context = context;
        }

        public async Task AddAsync(User user)
        {
           _context.Users.AddAsync(user);
           await _context.SaveChangesAsync();
        }

        public async Task<List<User>> GetAllAsync() => await _context.Users.Include(u => u.Role).ToListAsync();

        public async Task<User> GetByEmailAsync(string email) => await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Email == email);

        public async Task<User> GetByIdAsync(int id) => await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Id == id);

        public async Task<User> GetByPhoneNumberAsync(string phoneNumber) => await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Phone == phoneNumber);

        public async Task<List<User>> GetByStatusAsync(UserStatus status) => await _context.Users.Include(u => u.Role).Where(u => u.Status == status).ToListAsync();


        public async Task<User> GetByUsernameAsync(string username) => await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.UserName == username);

        public async Task UpdateAsync(User user)
        {
            _context.Users.Update(user);
            await _context.SaveChangesAsync();
        }
    }
}
