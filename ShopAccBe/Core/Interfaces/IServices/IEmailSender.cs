using System.Threading.Tasks;

namespace Core.Interfaces.IServices
{
    public interface IEmailSender
    {
        Task SendAsync(string toEmail, string subject, string htmlBody);
    }
}
