using Core.DTOs;
using Core.Interfaces.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Linq;
using System.Security.Claims;

namespace ShopAccBe.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : Controller
    {
        private readonly IUserService _userService;

        public UserController(IUserService userService)
        {
            _userService = userService;
        }

        private static UserDto MapUser(Core.Entities.User user)
        {
            return new UserDto
            {
                Id = user.Id,
                UserName = user.UserName,
                FullName = user.FullName,
                Email = user.Email,
                Phone = user.Phone,
                RoleId = user.RoleId,
                RoleName = user.Role?.RoleName ?? string.Empty,
                Status = user.Status,
                CreatedAt = user.CreatedAt,
                EmailConfirmed = user.EmailConfirmed,
                ProfileCompleted = user.ProfileCompleted
            };
        }

        [Authorize]
        [HttpGet("me")]
        public async Task<IActionResult> GetCurrentUser()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
                return Unauthorized();

            var user = await _userService.GetByIdAsync(int.Parse(userId));

            return user == null ? NotFound() : Ok(MapUser(user));
        }

        [Authorize]
        [HttpGet("GetUser{id}")]
        public async Task<IActionResult> GetUserById(int id)
        {
            var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var isAdmin = User.IsInRole("Admin");
            if (!isAdmin && (!int.TryParse(callerId, out var cid) || cid != id))
                return Forbid();

            var user = await _userService.GetByIdAsync(id);
            return user == null ? NotFound() : Ok(MapUser(user));
        }

        [Authorize(Roles = "Admin")]
        [HttpGet("GetAllUser")]
        public async Task<IActionResult> GetAllUsers()
        {
            var users = await _userService.GetAllUsersAsync();
            return Ok(users.Select(MapUser).ToList());
        }

        [Authorize]
        [HttpPut("UpdateUser")]
        public async Task<IActionResult> UpdateUser([FromBody] UpdateUserDto dto)
        {
            try
            {
                var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                var isAdmin = User.IsInRole("Admin");
                if (!int.TryParse(callerId, out var cid)) return Unauthorized();
                if (!isAdmin && cid != dto.Id) return Forbid();

                var existing = await _userService.GetByIdAsync(dto.Id);
                if (existing == null) return NotFound(new { message = "User not found." });

                if (!string.IsNullOrWhiteSpace(dto.UserName)) existing.UserName = dto.UserName;
                if (!string.IsNullOrWhiteSpace(dto.FullName)) existing.FullName = dto.FullName;
                if (!string.IsNullOrWhiteSpace(dto.Email)) existing.Email = dto.Email;
                if (dto.Phone != null) existing.Phone = dto.Phone;

                if (isAdmin)
                {
                    if (dto.RoleId.HasValue) existing.RoleId = dto.RoleId.Value;
                    if (dto.Status.HasValue) existing.Status = dto.Status.Value;
                }

                await _userService.UpdateAsync(existing);
                return Ok(new { message = "User updated successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User not found." });
            }
        }

        [Authorize]
        [HttpPut("CompleteProfile")]
        public async Task<IActionResult> CompleteProfile([FromBody] CompleteProfileDto dto)
        {
            try
            {
                var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (!int.TryParse(callerId, out var userId)) return Unauthorized();

                if (string.IsNullOrWhiteSpace(dto.FullName) || string.IsNullOrWhiteSpace(dto.Password))
                    return BadRequest(new { message = "Full name and password are required." });

                await _userService.CompleteProfileAsync(userId, dto.FullName, dto.Phone, dto.Password);
                return Ok(new { message = "Profile completed successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "User not found." });
            }
        }
    }
}
