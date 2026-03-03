using Core.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IAuthService
    {
        Task RegisterAsync(RegisterDto dto, string ipAddress);
        Task<AuthResultDto> LoginAsync(LoginDto dto, string ipAddress);
        Task<AuthResultDto> GoogleLoginAsync(string idToken, string ipAddress);
        Task<AuthResultDto> RefreshTokenAsync(string token, string ipAddress);
        Task RevokeTokenAsync(string token, string ipAddress);
        Task SendVerificationEmailAsync(string email, string ipAddress);
        Task<AuthResultDto> VerifyEmailAsync(string email, string code, string ipAddress);
    }
}
