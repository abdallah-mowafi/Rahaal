using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class AdmissionRequest
    {
        public int Id { get; set; }
        
        [Required]
        public string? UserId { get; set; }
        
        public virtual ApplicationUser? User { get; set; }
        
        [Required(ErrorMessage = "Full name is required")]
        [StringLength(100)]
        public string? FullName { get; set; }
        
        [Required(ErrorMessage = "Email is required")]
        [EmailAddress]
        public string? Email { get; set; }
        
        [Required(ErrorMessage = "Phone number is required")]
        [Phone]
        [StringLength(20)]
        public string? PhoneNumber { get; set; }
        
        [Required(ErrorMessage = "Passport number is required")]
        [StringLength(50)]
        public string? PassportNumber { get; set; }
        
        [Required(ErrorMessage = "Gender is required")]
        public string? Gender { get; set; } // Male, Female
        
        [Required(ErrorMessage = "Study level is required")]
        public string? StudyLevel { get; set; } // Undergraduate, Postgraduate
        
        [StringLength(500)]
        public string? Message { get; set; }
        
        [StringLength(50)]
        public string? SelectedPackage { get; set; } // Rahaal Basic, Rahaal Pro, Rahaal Premium
        
        public string? Status { get; set; } = "Pending"; // Pending, Reviewed, Approved, Rejected
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? ReviewedAt { get; set; }
        
        public string? AdminNotes { get; set; }
    }
}
