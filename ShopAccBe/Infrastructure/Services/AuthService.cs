using Core;
using Core.DTOs;
using Core.Entities;
using Core.Interfaces.IRepositories;
using Core.Interfaces.IServices;
using Google.Apis.Auth;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System;
using System.Collections.Generic;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace Infrastructure.Services
{
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IRefreshtokenRepository _refreshTokenRepository;
        private readonly IEmailVerificationTokenRepository _emailVerificationTokenRepository;
        private readonly IEmailSender _emailSender;
        private readonly JWTSettings _jwtSettings;
        private readonly GoogleAuthSettings _googleAuthSettings;
        private readonly EmailVerificationSettings _emailVerificationSettings;

        public AuthService(
            IUserRepository userRepository,
            IRefreshtokenRepository refreshTokenRepository,
            IEmailVerificationTokenRepository emailVerificationTokenRepository,
            IEmailSender emailSender,
            IOptions<JWTSettings> jwtOptions,
            IOptions<GoogleAuthSettings> googleOptions,
            IOptions<EmailVerificationSettings> emailVerificationOptions)
        {
            _userRepository = userRepository;
            _refreshTokenRepository = refreshTokenRepository;
            _emailVerificationTokenRepository = emailVerificationTokenRepository;
            _emailSender = emailSender;
            _jwtSettings = jwtOptions.Value;
            _googleAuthSettings = googleOptions.Value;
            _emailVerificationSettings = emailVerificationOptions.Value;
        }

        public async Task<AuthResultDto> LoginAsync(LoginDto dto, string ipAddress)
        {
            var identifier = dto.Username?.Trim() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(identifier) || string.IsNullOrWhiteSpace(dto.Password))
            {
                throw new InvalidOperationException("Username/email and password are required.");
            }
            User user;
            if (identifier.Contains("@"))
            {
                user = await _userRepository.GetByEmailAsync(identifier);
            }
            else
            {
                user = await _userRepository.GetByUsernameAsync(identifier);
            }

            if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
            {
                throw new UnauthorizedAccessException("Invalid username or password.");
            }
            if (!user.EmailConfirmed)
            {
                await SendVerificationEmailAsync(user.Email, ipAddress);
                return new AuthResultDto
                {
                    NeedsEmailVerify = true,
                    NeedsProfile = user.ProfileCompleted == false,
                    User = new AuthUserDto
                    {
                        Id = user.Id,
                        UserName = user.UserName,
                        Role = user.Role.RoleName,
                        Status = user.Status
                    }
                };
            }
            var jwtToken = CreateJwtToken(user);
            var (refreshTokenEntity, plainRefreshToken) =
            CreateRefreshToken(ipAddress, user.Id);

            await _refreshTokenRepository.AddAsync(refreshTokenEntity);
            return new AuthResultDto
            {
                AccessToken = jwtToken,
                RefreshToken = plainRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpirationMinutes),
                NeedsProfile = user.ProfileCompleted == false,
                User = new AuthUserDto
                {
                    Id = user.Id, 
                    UserName = user.UserName,
                    Role = user.Role.RoleName,
                    Status = user.Status
                }
            };
        }

        public async Task<AuthResultDto> GoogleLoginAsync(string idToken, string ipAddress)
        {
            if (string.IsNullOrWhiteSpace(idToken))
                throw new InvalidOperationException("Invalid Google token.");

            var googleClientId = _googleAuthSettings.ClientId?.Trim();
            if (string.IsNullOrWhiteSpace(googleClientId) ||
                googleClientId.StartsWith("CHANGE_ME", StringComparison.OrdinalIgnoreCase) ||
                !googleClientId.EndsWith(".apps.googleusercontent.com", StringComparison.OrdinalIgnoreCase))
            {
                throw new InvalidOperationException("Google login is not configured on the server.");
            }

            var tokenAudience = TryExtractAudienceFromGoogleToken(idToken);
            GoogleJsonWebSignature.Payload payload;
            try
            {
                payload = await GoogleJsonWebSignature.ValidateAsync(idToken, new GoogleJsonWebSignature.ValidationSettings
                {
                    Audience = new[] { googleClientId }
                });
            }
            catch (InvalidJwtException ex)
            {
                throw new InvalidOperationException(
                    $"Google token audience mismatch. token_aud='{tokenAudience ?? "unknown"}', configured_client_id='{googleClientId}'.",
                    ex);
            }

            if (string.IsNullOrWhiteSpace(payload.Email))
                throw new InvalidOperationException("Google account email not found.");

            var user = await _userRepository.GetByEmailAsync(payload.Email);
            if (user != null)
            {
                if (!string.IsNullOrEmpty(user.GoogleId) && user.GoogleId != payload.Subject)
                    throw new InvalidOperationException("Email đã được liên kết với tài khoản Google khác.");

                if (string.IsNullOrEmpty(user.GoogleId))
                {
                    user.GoogleId = payload.Subject;
                    if (string.IsNullOrWhiteSpace(user.AvatarUrl) && !string.IsNullOrWhiteSpace(payload.Picture))
                        user.AvatarUrl = payload.Picture;
                    await _userRepository.UpdateAsync(user);
                }

                if (!user.EmailConfirmed)
                {
                    await SendVerificationEmailAsync(user.Email, ipAddress);
                    return new AuthResultDto
                    {
                        NeedsEmailVerify = true,
                        NeedsProfile = user.ProfileCompleted == false,
                        User = new AuthUserDto
                        {
                            Id = user.Id,
                            UserName = user.UserName,
                            Role = user.Role.RoleName,
                            Status = user.Status
                        }
                    };
                }

                var jwtToken = CreateJwtToken(user);
                var (refreshTokenEntity, plainRefreshToken) =
                    CreateRefreshToken(ipAddress, user.Id);
                await _refreshTokenRepository.AddAsync(refreshTokenEntity);
                return new AuthResultDto
                {
                    AccessToken = jwtToken,
                    RefreshToken = plainRefreshToken,
                    ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpirationMinutes),
                    NeedsProfile = user.ProfileCompleted == false,
                    User = new AuthUserDto
                    {
                        Id = user.Id,
                        UserName = user.UserName,
                        Role = user.Role.RoleName,
                        Status = user.Status
                    }
                };
            }

            var baseUserName = payload.Email.Split('@')[0];
            var candidate = baseUserName;
            var suffix = 0;
            while (await _userRepository.GetByUsernameAsync(candidate) != null)
            {
                suffix++;
                candidate = $"{baseUserName}{suffix}";
            }

            return new AuthResultDto
            {
                NeedsRegistration = true,
                NeedsProfile = true,
                User = new AuthUserDto
                {
                    Id = 0,
                    UserName = candidate,
                    Role = "Customer",
                    Status = Core.Enums.UserStatus.Active
                }
            };
        }

        private static string? TryExtractAudienceFromGoogleToken(string idToken)
        {
            try
            {
                var parts = idToken.Split('.');
                if (parts.Length < 2)
                {
                    return null;
                }

                var payload = parts[1]
                    .Replace('-', '+')
                    .Replace('_', '/');

                switch (payload.Length % 4)
                {
                    case 2:
                        payload += "==";
                        break;
                    case 3:
                        payload += "=";
                        break;
                }

                var jsonBytes = Convert.FromBase64String(payload);
                using var doc = JsonDocument.Parse(jsonBytes);

                if (doc.RootElement.TryGetProperty("aud", out var audElement) &&
                    audElement.ValueKind == JsonValueKind.String)
                {
                    return audElement.GetString();
                }

                return null;
            }
            catch
            {
                return null;
            }
        }

        public async Task<AuthResultDto> RefreshTokenAsync(string refreshToken, string ipAddress)
        {
            var existingToken = await _refreshTokenRepository.GetByPlainTokenAsync(refreshToken);
            if (existingToken == null || !existingToken.IsActive)
            {
                throw new UnauthorizedAccessException("Invalid or expired refresh token.");

            }

            var user = await _userRepository.GetByIdAsync(existingToken.UserId);

            existingToken.RevokedAt = DateTime.UtcNow;
            existingToken.RevokedByIp = ipAddress;

            var (newRefreshTokenEntity, plainNewRefreshToken) =
                CreateRefreshToken(ipAddress, user.Id);

            existingToken.ReplacedByTokenHash = newRefreshTokenEntity.TokenHash;
            await _refreshTokenRepository.UpdateAsync(existingToken);


            await _refreshTokenRepository.AddAsync(newRefreshTokenEntity);


            var newJwtToken = CreateJwtToken(  user);

            return new AuthResultDto
            {
                AccessToken = newJwtToken,
                RefreshToken = plainNewRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpirationMinutes),
                NeedsProfile = user.ProfileCompleted == false,
                User = new AuthUserDto
                {
                    Id = user.Id,
                    UserName = user.UserName,
                    Role = user.Role.RoleName,
                    Status = user.Status
                }
            };


        }

        public async Task RegisterAsync(RegisterDto dto, string ipAddress)
        {
            if (await _userRepository.GetByUsernameAsync(dto.Username) != null)
            {
                throw new InvalidOperationException("Tên đăng nhập đã tồn tại");
            }
            if (await _userRepository.GetByEmailAsync(dto.Email) != null)
            {
                throw new InvalidOperationException("Email đã được sử dụng.");
            }
            if (!string.IsNullOrEmpty(dto.PhoneNumber) && await _userRepository.GetByPhoneNumberAsync(dto.PhoneNumber) != null)
            {
                throw new InvalidOperationException("Số điện thoại đã được sử dụng.");
            }

            var newUser = new User
            {
                UserName = dto.Username,
                Email = dto.Email,
                Phone = dto.PhoneNumber,
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
                FullName = dto.FullName,
                RoleId = 1,
                Status = Core.Enums.UserStatus.Active,
                CreatedAt = DateTime.UtcNow,
                EmailConfirmed = false,
                ProfileCompleted = true
            };

            await _userRepository.AddAsync(newUser);
            await SendVerificationEmailAsync(newUser.Email, ipAddress);
        }

        public async Task SendVerificationEmailAsync(string email, string ipAddress)
        {
            var normalizedEmail = (email ?? string.Empty).Trim().ToLowerInvariant();
            if (string.IsNullOrWhiteSpace(normalizedEmail))
                throw new InvalidOperationException("Email is required.");

            var user = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (user == null)
                throw new KeyNotFoundException("User not found.");

            if (user.EmailConfirmed)
                return;

            const int maxAttempts = 10;
            string verificationCode = string.Empty;
            string tokenHash = string.Empty;
            var hasUniqueCode = false;

            for (var attempt = 0; attempt < maxAttempts; attempt++)
            {
                verificationCode = GenerateSixDigitCode();
                tokenHash = HashEmailVerificationCode(user.Id, verificationCode);

                var existingToken = await _emailVerificationTokenRepository.GetByHashAsync(tokenHash);
                if (existingToken == null)
                {
                    hasUniqueCode = true;
                    break;
                }
            }

            if (!hasUniqueCode)
                throw new InvalidOperationException("Unable to generate verification code. Please try again.");

            var token = new EmailVerificationToken
            {
                UserId = user.Id,
                TokenHash = tokenHash,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_emailVerificationSettings.TokenTtlMinutes),
                CreatedAt = DateTime.UtcNow
            };

            await _emailVerificationTokenRepository.AddAsync(token);

            var subject = "Mã OTP xác minh email";
            var body = $@"
                <p>Chào {user.FullName},</p>
                <p>Mã OTP xác minh của bạn là:</p>
                <p style=""font-size: 28px; font-weight: 700; letter-spacing: 4px;"">{verificationCode}</p>
                <p>Mã có hiệu lực trong {_emailVerificationSettings.TokenTtlMinutes} phút.</p>
                <p>Nếu bạn không yêu cầu thao tác này, hãy bỏ qua email.</p>";

            await _emailSender.SendAsync(user.Email, subject, body);
        }

        public async Task<AuthResultDto> VerifyEmailAsync(string email, string code, string ipAddress)
        {
            var normalizedEmail = (email ?? string.Empty).Trim().ToLowerInvariant();
            var normalizedCode = new string((code ?? string.Empty)
                .Where(char.IsDigit)
                .Take(6)
                .ToArray());

            if (string.IsNullOrWhiteSpace(normalizedEmail))
                throw new InvalidOperationException("Email is required.");

            if (normalizedCode.Length != 6 || !normalizedCode.All(char.IsDigit))
                throw new InvalidOperationException("Invalid verification code.");

            var user = await _userRepository.GetByEmailAsync(normalizedEmail);
            if (user == null)
                throw new InvalidOperationException("Invalid or expired verification code.");

            var tokenHash = HashEmailVerificationCode(user.Id, normalizedCode);
            var verification = await _emailVerificationTokenRepository.GetByHashAsync(tokenHash);
            if (verification == null ||
                verification.UserId != user.Id ||
                verification.UsedAt.HasValue ||
                verification.ExpiresAt <= DateTime.UtcNow)
            {
                throw new InvalidOperationException("Invalid or expired verification code.");
            }

            user.EmailConfirmed = true;
            verification.UsedAt = DateTime.UtcNow;

            await _userRepository.UpdateAsync(user);
            await _emailVerificationTokenRepository.UpdateAsync(verification);

            var jwtToken = CreateJwtToken(user);
            var (refreshTokenEntity, plainRefreshToken) =
                CreateRefreshToken(ipAddress, user.Id);
            await _refreshTokenRepository.AddAsync(refreshTokenEntity);

            return new AuthResultDto
            {
                AccessToken = jwtToken,
                RefreshToken = plainRefreshToken,
                ExpiresAt = DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpirationMinutes),
                NeedsProfile = user.ProfileCompleted == false,
                User = new AuthUserDto
                {
                    Id = user.Id,
                    UserName = user.UserName,
                    Role = user.Role.RoleName,
                    Status = user.Status
                }
            };
        }



        public async Task RevokeTokenAsync(string refreshToken, string ipAddress)
        {
            var token = await _refreshTokenRepository.GetByPlainTokenAsync(refreshToken);
            if (token == null || !token.IsActive)
            {
                throw new UnauthorizedAccessException("Invalid or expired refresh token.");
            }

            token.RevokedAt = DateTime.UtcNow;
            token.RevokedByIp = ipAddress;
            await _refreshTokenRepository.UpdateAsync(token);
        }


        #region Helpers
        private string CreateJwtToken(User user)
        {
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Role, user.Role.RoleName)
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtSettings.Secret));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            var token = new JwtSecurityToken(
                _jwtSettings.Issuer,
                _jwtSettings.Audience,
                claims,
                expires: DateTime.UtcNow.AddMinutes(_jwtSettings.AccessTokenExpirationMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private (RefreshToken entity, string plainToken) CreateRefreshToken(
       string ipAddress, int userId)
        {
            var plainToken = GenerateRandomToken();

            var refreshToken = new RefreshToken
            {
                TokenHash = BCrypt.Net.BCrypt.HashPassword(plainToken),
                ExpiresAt = DateTime.UtcNow.AddDays(_jwtSettings.RefreshTokenExpirationDays),
                CreatedAt = DateTime.UtcNow,
                CreatedByIp = ipAddress,
                UserId = userId
            };

            return (refreshToken, plainToken);
        }

        private static string GenerateRandomToken()
        {
            var bytes = RandomNumberGenerator.GetBytes(64);
            return Convert.ToBase64String(bytes);
        }

        private static string GenerateSixDigitCode()
        {
            return RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        }

        private static string HashEmailVerificationCode(int userId, string code)
        {
            return HashToken($"{userId}:{code}");
        }

        private static string HashToken(string token)
        {
            using var sha256 = SHA256.Create();
            var bytes = Encoding.UTF8.GetBytes(token);
            var hash = sha256.ComputeHash(bytes);
            return Convert.ToBase64String(hash);
        }





        #endregion
    }
}
