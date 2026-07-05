using System.Security.Claims;

namespace StudyInEgyptMVC.Services
{
    public interface IRoleValidationService
    {
        Task<bool> IsAdminUserAsync(ClaimsPrincipal user);
        Task<bool> CanCreateRequestAsync(ClaimsPrincipal user);
        string GetAdminRestrictionMessage(string culture);
    }
}