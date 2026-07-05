using Microsoft.AspNetCore.Identity;
using StudyInEgyptMVC.Models;
using System.Security.Claims;

namespace StudyInEgyptMVC.Services
{
    public class AuditLoggingService : IAuditLoggingService
    {
        private readonly ILogger<AuditLoggingService> _logger;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AuditLoggingService(
            ILogger<AuditLoggingService> logger,
            UserManager<ApplicationUser> userManager,
            IHttpContextAccessor httpContextAccessor)
        {
            _logger = logger;
            _userManager = userManager;
            _httpContextAccessor = httpContextAccessor;
        }

        public void LogAdminRequestAttempt(ClaimsPrincipal user, string action, string? additionalInfo = null)
        {
            var context = GetAuditContext(user);
            
            _logger.LogWarning("SECURITY_AUDIT: Admin user attempted restricted action. " +
                "UserId: {UserId}, Action: {Action}, IP: {IpAddress}, UserAgent: {UserAgent}, " +
                "Timestamp: {Timestamp}, AdditionalInfo: {AdditionalInfo}",
                context.UserId,
                action,
                context.IpAddress,
                context.UserAgent,
                DateTime.UtcNow,
                additionalInfo ?? "None");
        }

        public void LogSecurityEvent(string eventType, ClaimsPrincipal? user, string description, string? additionalInfo = null)
        {
            var context = GetAuditContext(user);
            
            _logger.LogWarning("SECURITY_AUDIT: {EventType}. " +
                "UserId: {UserId}, Description: {Description}, IP: {IpAddress}, UserAgent: {UserAgent}, " +
                "Timestamp: {Timestamp}, AdditionalInfo: {AdditionalInfo}",
                eventType,
                context.UserId ?? "Anonymous",
                description,
                context.IpAddress,
                context.UserAgent,
                DateTime.UtcNow,
                additionalInfo ?? "None");
        }

        public void LogUserAction(ClaimsPrincipal user, string action, string? entityType = null, string? entityId = null)
        {
            var context = GetAuditContext(user);
            
            _logger.LogInformation("USER_AUDIT: User action performed. " +
                "UserId: {UserId}, Action: {Action}, EntityType: {EntityType}, EntityId: {EntityId}, " +
                "IP: {IpAddress}, Timestamp: {Timestamp}",
                context.UserId,
                action,
                entityType ?? "None",
                entityId ?? "None",
                context.IpAddress,
                DateTime.UtcNow);
        }

        private AuditContext GetAuditContext(ClaimsPrincipal? user)
        {
            var httpContext = _httpContextAccessor.HttpContext;
            
            return new AuditContext
            {
                UserId = user != null ? _userManager.GetUserId(user) : null,
                IpAddress = GetClientIpAddress(httpContext),
                UserAgent = httpContext?.Request.Headers["User-Agent"].FirstOrDefault() ?? "Unknown",
                RequestPath = httpContext?.Request.Path.Value ?? "Unknown",
                RequestMethod = httpContext?.Request.Method ?? "Unknown"
            };
        }

        private string GetClientIpAddress(HttpContext? context)
        {
            if (context == null) return "Unknown";

            // Check for forwarded IP first (in case of proxy/load balancer)
            var forwardedFor = context.Request.Headers["X-Forwarded-For"].FirstOrDefault();
            if (!string.IsNullOrEmpty(forwardedFor))
            {
                return forwardedFor.Split(',')[0].Trim();
            }

            // Check for real IP header
            var realIp = context.Request.Headers["X-Real-IP"].FirstOrDefault();
            if (!string.IsNullOrEmpty(realIp))
            {
                return realIp;
            }

            // Fall back to connection remote IP
            return context.Connection.RemoteIpAddress?.ToString() ?? "Unknown";
        }

        private class AuditContext
        {
            public string? UserId { get; set; }
            public string IpAddress { get; set; } = string.Empty;
            public string UserAgent { get; set; } = string.Empty;
            public string RequestPath { get; set; } = string.Empty;
            public string RequestMethod { get; set; } = string.Empty;
        }
    }
}