using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    /// <summary>
    /// Represents audit log entries for admin actions
    /// </summary>
    public class AdminAuditLog
    {
        public int Id { get; set; }
        
        [Required]
        [StringLength(450)]
        public string AdminId { get; set; } = string.Empty;
        
        [Required]
        [StringLength(100)]
        public string Action { get; set; } = string.Empty;
        
        [Required]
        [StringLength(50)]
        public string Module { get; set; } = string.Empty;
        
        [StringLength(1000)]
        public string? Details { get; set; }
        
        public string? TargetId { get; set; }
        
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        
        [Required]
        [StringLength(45)]
        public string IpAddress { get; set; } = string.Empty;
        
        // Navigation property
        public virtual ApplicationUser Admin { get; set; } = null!;
    }
}