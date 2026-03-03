using Core.Entities;
using System.Threading.Tasks;

namespace Core.Interfaces.IRepositories
{
    public interface IEmailVerificationTokenRepository
    {
        Task AddAsync(EmailVerificationToken token);
        Task<EmailVerificationToken?> GetByHashAsync(string tokenHash);
        Task UpdateAsync(EmailVerificationToken token);
    }
}
