using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Extensions;

namespace StudyInEgyptMVC.Services
{
    /// <summary>
    /// Wrapper class for caching boolean values
    /// </summary>
    public class BoolWrapper
    {
        public bool Value { get; set; }
    }

    /// <summary>
    /// Simple cache implementation for temporary use
    /// </summary>
    public class SimpleCacheStrategy : ICacheStrategy
    {
        private readonly Dictionary<string, (object Value, DateTime Expiry)> _cache = new();

        public Task<T?> GetAsync<T>(string key) where T : class
        {
            if (_cache.TryGetValue(key, out var item) && item.Expiry > DateTime.UtcNow)
            {
                return Task.FromResult(item.Value as T);
            }
            return Task.FromResult<T?>(null);
        }

        public Task SetAsync<T>(string key, T value, TimeSpan? expiration = null) where T : class
        {
            var expiry = expiration.HasValue ? DateTime.UtcNow.Add(expiration.Value) : DateTime.UtcNow.AddHours(1);
            _cache[key] = (value, expiry);
            return Task.CompletedTask;
        }

        public Task RemoveAsync(string key)
        {
            _cache.Remove(key);
            return Task.CompletedTask;
        }

        public Task RemoveByPatternAsync(string pattern)
        {
            var keysToRemove = _cache.Keys.Where(k => k.Contains(pattern)).ToList();
            foreach (var key in keysToRemove)
            {
                _cache.Remove(key);
            }
            return Task.CompletedTask;
        }
    }

    /// <summary>
    /// Service for managing admin permissions with caching and audit logging
    /// </summary>
    public class AdminPermissionService : IAdminPermissionService
    {
        private readonly ApplicationDbContext _context;
        private readonly ICacheStrategy _cache;
        private readonly IAuditLoggingService _auditLogger;
        private readonly ILogger<AdminPermissionService> _logger;
        
        private const string CACHE_KEY_PREFIX = "admin_permissions_";
        private const int CACHE_DURATION_MINUTES = 30;
        
        public AdminPermissionService(
            ApplicationDbContext context,
            IAuditLoggingService auditLogger,
            ILogger<AdminPermissionService> logger)
        {
            _context = context;
            _cache = new SimpleCacheStrategy(); // Temporary simple implementation
            _auditLogger = auditLogger;
            _logger = logger;
        }
        
        public async Task<bool> HasPermissionAsync(string adminId, PermissionModule module, PermissionAction action)
        {
            try
            {
                var cacheKey = $"{CACHE_KEY_PREFIX}{adminId}_{module}_{action}";
                
                // Create a wrapper class for bool to work with cache
                var result = await _cache.GetOrSetAsync($"{cacheKey}_wrapper", async () =>
                {
                    var permission = await _context.AdminPermissions
                        .FirstOrDefaultAsync(p => 
                            p.AdminId == adminId && 
                            p.Module == module && 
                            p.Action == action &&
                            p.IsActive);
                    
                    return new BoolWrapper { Value = permission?.IsGranted ?? false };
                }, TimeSpan.FromMinutes(CACHE_DURATION_MINUTES));
                
                return result.Value;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error checking permission for admin {AdminId}, module {Module}, action {Action}", 
                    adminId, module, action);
                return false;
            }
        }
        
        public async Task<List<AdminPermission>> GetAdminPermissionsAsync(string adminId)
        {
            try
            {
                return await _context.AdminPermissions
                    .Include(p => p.Admin)
                    .Include(p => p.GrantedByAdmin)
                    .Where(p => p.AdminId == adminId)
                    .OrderBy(p => p.Module)
                    .ThenBy(p => p.Action)
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving permissions for admin {AdminId}", adminId);
                return new List<AdminPermission>();
            }
        }
        
        public async Task<Result> GrantPermissionAsync(string adminId, PermissionModule module, PermissionAction action, string grantedByAdminId, string? notes = null)
        {
            try
            {
                // Check if permission already exists
                var existingPermission = await _context.AdminPermissions
                    .FirstOrDefaultAsync(p => 
                        p.AdminId == adminId && 
                        p.Module == module && 
                        p.Action == action);
                
                if (existingPermission != null)
                {
                    existingPermission.Grant(grantedByAdminId, notes);
                }
                else
                {
                    var newPermission = new AdminPermission
                    {
                        AdminId = adminId,
                        Module = module,
                        Action = action,
                        IsGranted = true,
                        GrantedAt = DateTime.UtcNow,
                        GrantedByAdminId = grantedByAdminId,
                        Notes = notes
                    };
                    
                    _context.AdminPermissions.Add(newPermission);
                }
                
                await _context.SaveChangesAsync();
                
                // Clear cache
                await ClearPermissionCacheAsync(adminId);
                
                // Log audit trail - using existing interface method
                _auditLogger.LogUserAction(
                    new System.Security.Claims.ClaimsPrincipal(new System.Security.Claims.ClaimsIdentity(new[] { 
                        new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.NameIdentifier, grantedByAdminId) 
                    })),
                    "PermissionGranted",
                    "AdminPermission",
                    $"{adminId}_{module}_{action}"
                );
                
                _logger.LogInformation("Permission {Module}.{Action} granted to admin {AdminId} by {GrantedBy}", 
                    module, action, adminId, grantedByAdminId);
                
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error granting permission {Module}.{Action} to admin {AdminId}", 
                    module, action, adminId);
                return Result.Failure("Failed to grant permission");
            }
        }
        
        public async Task<Result> RevokePermissionAsync(string adminId, PermissionModule module, PermissionAction action, string revokedByAdminId)
        {
            try
            {
                var permission = await _context.AdminPermissions
                    .FirstOrDefaultAsync(p => 
                        p.AdminId == adminId && 
                        p.Module == module && 
                        p.Action == action);
                
                if (permission == null)
                {
                    return Result.Failure("Permission not found");
                }
                
                permission.Revoke(revokedByAdminId);
                await _context.SaveChangesAsync();
                
                // Clear cache
                await ClearPermissionCacheAsync(adminId);
                
                // Log audit trail - using existing interface method
                _auditLogger.LogUserAction(
                    new System.Security.Claims.ClaimsPrincipal(new System.Security.Claims.ClaimsIdentity(new[] { 
                        new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.NameIdentifier, revokedByAdminId) 
                    })),
                    "PermissionRevoked",
                    "AdminPermission",
                    $"{adminId}_{module}_{action}"
                );
                
                _logger.LogInformation("Permission {Module}.{Action} revoked from admin {AdminId} by {RevokedBy}", 
                    module, action, adminId, revokedByAdminId);
                
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error revoking permission {Module}.{Action} from admin {AdminId}", 
                    module, action, adminId);
                return Result.Failure("Failed to revoke permission");
            }
        }
        
        public async Task<Dictionary<PermissionModule, List<AdminPermission>>> GetPermissionsByModuleAsync(string adminId)
        {
            try
            {
                var permissions = await GetAdminPermissionsAsync(adminId);
                
                return permissions
                    .GroupBy(p => p.Module)
                    .ToDictionary(g => g.Key, g => g.ToList());
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving permissions by module for admin {AdminId}", adminId);
                return new Dictionary<PermissionModule, List<AdminPermission>>();
            }
        }
        
        public async Task<Result> BulkUpdatePermissionsAsync(string adminId, List<(PermissionModule Module, PermissionAction Action, bool IsGranted)> permissions, string updatedByAdminId)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            
            try
            {
                foreach (var (module, action, isGranted) in permissions)
                {
                    if (isGranted)
                    {
                        await GrantPermissionAsync(adminId, module, action, updatedByAdminId, "Bulk update");
                    }
                    else
                    {
                        await RevokePermissionAsync(adminId, module, action, updatedByAdminId);
                    }
                }
                
                await transaction.CommitAsync();
                
                _logger.LogInformation("Bulk permission update completed for admin {AdminId} by {UpdatedBy}", 
                    adminId, updatedByAdminId);
                
                return Result.Success();
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                _logger.LogError(ex, "Error during bulk permission update for admin {AdminId}", adminId);
                return Result.Failure("Failed to update permissions");
            }
        }
        
        public async Task<List<AdminPermission>> GetPermissionAuditTrailAsync(string adminId)
        {
            try
            {
                return await _context.AdminPermissions
                    .Include(p => p.Admin)
                    .Include(p => p.GrantedByAdmin)
                    .Where(p => p.AdminId == adminId)
                    .OrderByDescending(p => p.GrantedAt)
                    .ToListAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving permission audit trail for admin {AdminId}", adminId);
                return new List<AdminPermission>();
            }
        }
        
        public async Task<bool> CanManagePermissionsAsync(string requestingAdminId)
        {
            // Super admin or user with specific permission management rights
            return await HasPermissionAsync(requestingAdminId, PermissionModule.Settings, PermissionAction.Edit);
        }
        
        private async Task ClearPermissionCacheAsync(string adminId)
        {
            try
            {
                // Clear all permission cache entries for this admin
                var modules = Enum.GetValues<PermissionModule>();
                var actions = Enum.GetValues<PermissionAction>();
                
                foreach (var module in modules)
                {
                    foreach (var action in actions)
                    {
                        var cacheKey = $"{CACHE_KEY_PREFIX}{adminId}_{module}_{action}";
                        await _cache.RemoveAsync(cacheKey);
                    }
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Error clearing permission cache for admin {AdminId}", adminId);
            }
        }
    }
}