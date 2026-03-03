using Core;
using Core.Interfaces.IServices;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class EmailSender : IEmailSender
    {
        private readonly EmailSettings _settings;
        private readonly ILogger<EmailSender> _logger;

        public EmailSender(IOptions<EmailSettings> options, ILogger<EmailSender> logger)
        {
            _settings = options.Value;
            _logger = logger;
        }

        public async Task SendAsync(string toEmail, string subject, string htmlBody)
        {
            var host = (_settings.Host ?? string.Empty).Trim();
            var fromEmail = (_settings.FromEmail ?? string.Empty).Trim();
            var username = (_settings.Username ?? string.Empty).Trim();
            var password = _settings.Password ?? string.Empty;
            var to = (toEmail ?? string.Empty).Trim();
            var isGmail = host.Equals("smtp.gmail.com", StringComparison.OrdinalIgnoreCase);

            if (isGmail)
            {
                // Gmail app password may be copied with spaces (xxxx xxxx xxxx xxxx)
                password = password.Replace(" ", string.Empty);
            }

            if (string.IsNullOrWhiteSpace(host))
                throw new InvalidOperationException("EmailSettings.Host is empty.");

            if (string.IsNullOrWhiteSpace(fromEmail))
                throw new InvalidOperationException("EmailSettings.FromEmail is empty.");

            if (string.IsNullOrWhiteSpace(to))
                throw new InvalidOperationException("Recipient email is empty.");

            if (isGmail && string.IsNullOrWhiteSpace(username))
                throw new InvalidOperationException("EmailSettings.Username is required for Gmail SMTP.");

            if (isGmail && string.IsNullOrWhiteSpace(password))
                throw new InvalidOperationException("EmailSettings.Password (Gmail app password) is required.");

            using var message = new MailMessage();
            message.From = new MailAddress(fromEmail, _settings.FromName?.Trim());
            message.To.Add(to);
            message.Subject = subject;
            message.Body = htmlBody;
            message.IsBodyHtml = true;

            using var client = new SmtpClient(host, _settings.Port)
            {
                EnableSsl = _settings.EnableSsl,
                DeliveryMethod = SmtpDeliveryMethod.Network,
                UseDefaultCredentials = false,
                Timeout = 30000
            };

            if (!string.IsNullOrWhiteSpace(username))
            {
                client.Credentials = new NetworkCredential(username, password);
            }

            try
            {
                await client.SendMailAsync(message);
            }
            catch (SmtpException ex)
            {
                var rootCause = ex.GetBaseException().Message;
                _logger.LogError(
                    ex,
                    "SMTP send failed. Host={Host}, Port={Port}, EnableSsl={EnableSsl}, Username={Username}, To={ToEmail}",
                    host,
                    _settings.Port,
                    _settings.EnableSsl,
                    username,
                    to);

                var gmailHint = isGmail
                    ? " Gmail tips: use 16-char App Password, keep 2-Step Verification ON, and use smtp.gmail.com:587 with SSL=true."
                    : string.Empty;

                throw new InvalidOperationException(
                    $"SMTP send failed (Host='{host}', Port={_settings.Port}, EnableSsl={_settings.EnableSsl}). Root cause: {rootCause}.{gmailHint}",
                    ex);
            }
        }
    }
}
