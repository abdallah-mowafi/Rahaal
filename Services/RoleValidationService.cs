using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Localization;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Resources;
using System.Security.Claims;

namespace StudyInEgyptMVC.Services
{
    public class RoleValidationService : IRoleValidationService
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IStringLocalizer<SharedResource> _localizer;
        private readonly ILogger<RoleValidationService> _logger;

        public RoleValidationService(
            UserManager<ApplicationUser> userManager,
            IStringLocalizer<SharedResource> localizer,
            ILogger<RoleValidationService> logger)
        {
            _userManager = userManager;
            _localizer = localizer;
            _logger = logger;
        }

        public async Task<bool> IsAdminUserAsync(ClaimsPrincipal user)
        {
            try
            {
                if (user?.Identity?.IsAuthenticated != true)
                {
                    return false;
                }

                var appUser = await _userManager.GetUserAsync(user);
                if (appUser == null)
                {
                    return false;
                }

                return await _userManager.IsInRoleAsync(appUser, "Admin");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error checking if user is admin");
                return false;
            }
        }

        public async Task<bool> CanCreateRequestAsync(ClaimsPrincipal user)
        {
            return !await IsAdminUserAsync(user);
        }

        public string GetAdminRestrictionMessage(string culture)
        {
            return _localizer["AdminCannotCreateRequests"];
        }
    }
}