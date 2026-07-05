using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    /// <summary>
    /// Service interface for managing admin permissions
    /// </summary>
    public interface IAdminPermissionService
    {
        /// <summary>
        /// Checks if an admin has a specific permission
        /// </summary>
        Task<bool> HasPermissionAsync(string adminId, PermissionModule module, PermissionAction action);
        
        /// <summary>
        /// Gets all permissions for a specific admin
        /// </summary>
        Task<List<AdminPermission>> GetAdminPermissionsAsync(string adminId);
        
        /// <summary>
        /// Grants a permission to an admin
        /// </summary>
        Task<Result> GrantPermissionAsync(string adminId, PermissionModule module, PermissionAction action, string grantedByAdminId, string? notes = null);
        
        /// <summary>
        /// Revokes a permission from an admin
        /// </summary>
        Task<Result> RevokePermissionAsync(string adminId, PermissionModule module, PermissionAction action, string revokedByAdminId);
        
        /// <summary>
        /// Gets all permissions grouped by module
        /// </summary>
        Task<Dictionary<PermissionModule, List<AdminPermission>>> GetPermissionsByModuleAsync(string adminId);
        
        /// <summary>
        /// Bulk update permissions for an admin
        /// </summary>
        Task<Result> BulkUpdatePermissionsAsync(string adminId, List<(PermissionModule Module, PermissionAction Action, bool IsGranted)> permissions, string updatedByAdminId);
        
        /// <summary>
        /// Gets permission audit trail for an admin
        /// </summary>
        Task<List<AdminPermission>> GetPermissionAuditTrailAsync(string adminId);
        
        /// <summary>
        /// Validates if the requesting admin has permission to manage permissions
        /// </summary>
        Task<bool> CanManagePermissionsAsync(string requestingAdminId);
    }
}