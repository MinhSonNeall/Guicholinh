using Core.Entities;
using Core.Interfaces.IRepositories;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class RefreshTokenRepository : IRefreshtokenRepository
    {  
        private readonly ShopAccContext _context;

        public RefreshTokenRepository(ShopAccContext context)
        {
            _context = context;
        }


        public async Task AddAsync(RefreshToken token)
        {
            await _context.RefreshTokens.AddAsync(token);
            await _context.SaveChangesAsync();
        }

    //    public async Task<RefreshToken> GetByTokenAsync(string token) => await _context.RefreshTokens.Include(t => t.User).SingleOrDefaultAsync(t => t.TokenHash == token);


        public async Task<RefreshToken?> GetByPlainTokenAsync(string plainToken)
        {
            var tokens = await _context.RefreshTokens
                .Where(t => t.RevokedAt == null && t.ExpiresAt > DateTime.UtcNow)
                .ToListAsync();

            return tokens.FirstOrDefault(t =>
                BCrypt.Net.BCrypt.Verify(plainToken, t.TokenHash));
        }

        public async Task UpdateAsync(RefreshToken token)

        {
             _context.RefreshTokens.Update(token);
            await _context.SaveChangesAsync();
        }
    }
}
