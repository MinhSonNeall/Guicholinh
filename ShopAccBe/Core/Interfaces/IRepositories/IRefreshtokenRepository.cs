using Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IRefreshtokenRepository
    {
        //Task<RefreshToken> GetByTokenAsync(string token);
        
        Task<RefreshToken> GetByPlainTokenAsync(string plainToken);
        Task AddAsync(RefreshToken token);
        Task UpdateAsync(RefreshToken token);
    }
}
