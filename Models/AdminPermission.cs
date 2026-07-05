using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudyInEgyptMVC.Models
{
    /// <summary>
    /// Represents granular permissions for admin users within specific modules and actions
    /// </summary>
    public class AdminPermission
    {
        public int Id { get; set; }
        
        [Required]
        [StringLength(450)] // Standard ASP.NET Identity user ID length
        public string AdminId { get; set; } = string.Empty;
        
        [Required]
        [StringLength(50)]
        public PermissionModule Module { get; set; }
        
        [Required]
        [StringLength(50)]
        public PermissionAction Action { get; set; }
        
        public bool IsGranted { get; set; } = true;
        
        public DateTime GrantedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? RevokedAt { get; set; }
        
        [Required]
        [StringLength(450)]
        public string GrantedByAdminId { get; set; } = string.Empty;
        
        public string? Notes { get; set; }
        
        // Navigation properties with proper foreign key configuration
        [ForeignKey(nameof(AdminId))]
        public virtual ApplicationUser Admin { get; set; } = null!;
        
        [ForeignKey(nameof(GrantedByAdminId))]
        public virtual ApplicationUser GrantedByAdmin { get; set; } = null!;
        
        // Computed properties
        public bool IsActive => IsGranted && RevokedAt == null;
        
        // Helper methods
        public void Revoke(string revokedByAdminId)
        {
            IsGranted = false;
            RevokedAt = DateTime.UtcNow;
            Notes = $"Revoked by admin {revokedByAdminId}";
        }
        
        public void Grant(string grantedByAdminId, string? notes = null)
        {
            IsGranted = true;
            RevokedAt = null;
            GrantedByAdminId = grantedByAdminId;
            GrantedAt = DateTime.UtcNow;
            Notes = notes;
        }
    }
    
    /// <summary>
    /// Enumeration of available permission modules
    /// </summary>
    public enum PermissionModule
    {
        Gallery = 1,
        Users = 2,
        Content = 3,
        Applications = 4,
        Messages = 5,
        Reports = 6,
        Settings = 7
    }
    
    /// <summary>
    /// Enumeration of available permission actions
    /// </summary>
    public enum PermissionAction
    {
        View = 1,
        Create = 2,
        Edit = 3,
        Delete = 4,
        Approve = 5,
        Export = 6,
        Import = 7
    }
}