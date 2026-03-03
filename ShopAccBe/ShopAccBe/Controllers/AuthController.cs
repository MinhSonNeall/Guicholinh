using Core.DTOs;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ShopAccBe.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : Controller
    {
        private readonly IAuthService _authService;
        private readonly ILogger<AuthController> _logger;

        public AuthController(IAuthService authService, ILogger<AuthController> logger)
        {
            _authService = authService;
            _logger = logger;
        }

        private string GetIpAddress()
        {
            return HttpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown";
        }

        [HttpPost("Register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            try
            {
                await _authService.RegisterAsync(dto, GetIpAddress());
                return Ok(new { message = "Registration successful" });
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Register failed for email: {Email}", dto?.Email);
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("Login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            try
            {
                var authResult = await _authService.LoginAsync(dto, GetIpAddress());
                return Ok(authResult);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Login unauthorized for identifier: {Identifier}", dto?.Username);
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Login failed for identifier: {Identifier}", dto?.Username);
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("Google")]
        public async Task<IActionResult> GoogleLogin([FromBody] GoogleLoginRequestDto dto)
        {
            try
            {
                var authResult = await _authService.GoogleLoginAsync(dto.IdToken, GetIpAddress());
                return Ok(authResult);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Google login unauthorized.");
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Google login failed.");
                var detail = ex.GetBaseException()?.Message;
                var message = string.IsNullOrWhiteSpace(detail) || detail == ex.Message
                    ? ex.Message
                    : $"{ex.Message} | Detail: {detail}";
                return BadRequest(new { message });
            }
        }

        [HttpPost("SendVerifyEmail")]
        public async Task<IActionResult> SendVerifyEmail([FromBody] EmailVerificationRequestDto dto)
        {
            try
            {
                await _authService.SendVerificationEmailAsync(dto.Email, GetIpAddress());
                return Ok(new { message = "Verification code sent." });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Send verify email failed for email: {Email}", dto?.Email);
                var detail = ex.GetBaseException()?.Message;
                var message = string.IsNullOrWhiteSpace(detail) || detail == ex.Message
                    ? ex.Message
                    : $"{ex.Message} | Detail: {detail}";
                return BadRequest(new { message });
            }
        }

        [HttpPost("VerifyEmail")]
        public async Task<IActionResult> VerifyEmail([FromBody] VerifyEmailDto dto)
        {
            try
            {
                var authResult = await _authService.VerifyEmailAsync(dto.Email, dto.Code, GetIpAddress());
                return Ok(authResult);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Verify email failed.");
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("RefreshToken")]
        public async Task<IActionResult> RefreshToken([FromBody] RefreshTokenRequestDto dto)
        {
            try
            {
                var authResult = await _authService.RefreshTokenAsync(dto.Token, GetIpAddress());
                return Ok(authResult);
            }
            catch (UnauthorizedAccessException ex)
            {
                _logger.LogWarning(ex, "Refresh token unauthorized.");
                return Unauthorized(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Refresh token failed.");
                return BadRequest(new { message = ex.Message });
            }
        }

        [Authorize]
        [HttpPost("Revoke")]
        public async Task<IActionResult> RevokeToken([FromBody] RefreshTokenRequestDto dto)
        {
            try
            {
                await _authService.RevokeTokenAsync(dto.Token, GetIpAddress());
                return Ok(new { message = "Token revoked successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Revoke token failed.");
                return BadRequest(new { message = ex.Message });
            }
        }

    }

}
