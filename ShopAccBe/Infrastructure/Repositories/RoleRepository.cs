using Core.Entities;
using Core.Interfaces.IRepositories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Infrastructure.Repositories
{
    public class RoleRepository : IRoleRepository

    {
        private readonly ShopAccContext _context;

        public RoleRepository(ShopAccContext context)
        {
            _context = context;
        }
        public async Task<Role> GetRoleById(int id)
        {
         return   await _context.Roles.FindAsync(id);
        }
    }
}
