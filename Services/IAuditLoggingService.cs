using System.Security.Claims;

namespace StudyInEgyptMVC.Services
{
    public interface IAuditLoggingService
    {
        void LogAdminRequestAttempt(ClaimsPrincipal user, string action, string? additionalInfo = null);
        void LogSecurityEvent(string eventType, ClaimsPrincipal? user, string description, string? additionalInfo = null);
        void LogUserAction(ClaimsPrincipal user, string action, string? entityType = null, string? entityId = null);
    }
}