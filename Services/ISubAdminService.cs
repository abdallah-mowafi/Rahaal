using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    /// <summary>
    /// Service interface for managing sub-admin operations
    /// </summary>
    public interface ISubAdminService
    {
        /// <summary>
        /// Promotes a user to sub-admin with specified permissions
        /// </summary>
        Task<Result> PromoteToSubAdminAsync(string userId, string promotedByAdminId, List<(PermissionModule Module, PermissionAction Action)> permissions, string? notes = null);
        
        /// <summary>
        /// Demotes a sub-admin back to regular user
        /// </summary>
        Task<Result> DemoteSubAdminAsync(string userId, string demotedByAdminId, string? reason = null);
        
        /// <summary>
        /// Gets all sub-admins created by a specific admin
        /// </summary>
        Task<List<ApplicationUser>> GetSubAdminsAsync(string createdByAdminId);
        
        /// <summary>
        /// Gets all users that can be promoted to sub-admin
        /// </summary>
        Task<List<ApplicationUser>> GetPromotableUsersAsync();
        
        /// <summary>
        /// Checks if a user can be promoted to sub-admin
        /// </summary>
        Task<bool> CanPromoteUserAsync(string userId, string requestingAdminId);
        
        /// <summary>
        /// Checks if an admin can manage a specific sub-admin
        /// </summary>
        Task<bool> CanManageSubAdminAsync(string subAdminId, string requestingAdminId);
        
        /// <summary>
        /// Updates sub-admin permissions
        /// </summary>
        Task<Result> UpdateSubAdminPermissionsAsync(string subAdminId, List<(PermissionModule Module, PermissionAction Action, bool IsGranted)> permissions, string updatedByAdminId);
        
        /// <summary>
        /// Gets sub-admin hierarchy information
        /// </summary>
        Task<SubAdminHierarchyInfo> GetSubAdminHierarchyAsync(string adminId);
    }
    
    /// <summary>
    /// Information about sub-admin hierarchy
    /// </summary>
    public class SubAdminHierarchyInfo
    {
        public ApplicationUser Admin { get; set; } = null!;
        public List<ApplicationUser> DirectSubAdmins { get; set; } = new();
        public List<AdminPermission> AdminPermissions { get; set; } = new();
        public int TotalSubAdminsCount { get; set; }
        public DateTime? LastActivityDate { get; set; }
    }
}