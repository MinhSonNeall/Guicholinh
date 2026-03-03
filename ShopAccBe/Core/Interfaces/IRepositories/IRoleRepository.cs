using Core.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IRoleRepository
    {
        Task<Role> GetRoleById(int id);
        
    }
}
