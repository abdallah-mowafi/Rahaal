using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class StudentMessage
    {
        public int Id { get; set; }
        
        [Required]
        public string? UserId { get; set; }
        
        public virtual ApplicationUser? User { get; set; }
        
        [Required]
        [StringLength(200)]
        public string? Title { get; set; }
        
        [Required]
        [StringLength(2000)]
        public string? Content { get; set; }
        
        public string? Type { get; set; } // Info, Warning, Success, Error
        
        public bool IsRead { get; set; } = false;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? ReadAt { get; set; }
        
        public string? AdminId { get; set; }
        
        public virtual ApplicationUser? Admin { get; set; }
    }
}
