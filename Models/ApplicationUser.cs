using Microsoft.AspNetCore.Identity;

namespace StudyInEgyptMVC.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string? UserType { get; set; }
        public string? FullName { get; set; }
        public DateTime? LastLoginDate { get; set; }
        public string? SelectedPackage { get; set; }
        
        // Admin hierarchy properties
        public bool IsSuperAdmin { get; set; } = false;
        public string? CreatedByAdminId { get; set; }
        public DateTime? AdminCreatedAt { get; set; }
        public bool IsAdminActive { get; set; } = true;
        
        // Navigation properties
        public virtual ApplicationUser? CreatedByAdmin { get; set; }
        public virtual ICollection<AdminPermission> AdminPermissions { get; set; } = new List<AdminPermission>();
        public virtual ICollection<AdminAuditLog> AdminActions { get; set; } = new List<AdminAuditLog>();
        public virtual ICollection<ApplicationUser> CreatedSubAdmins { get; set; } = new List<ApplicationUser>();
        public virtual ICollection<AdminPermission> GrantedPermissions { get; set; } = new List<AdminPermission>();
    }
}
