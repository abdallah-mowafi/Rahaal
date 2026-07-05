using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class ApplicationForm
    {
        public int Id { get; set; }

        [Required(ErrorMessage = "Full name is required")]
        [StringLength(100)]
        public string? StudentName { get; set; }

        [Required(ErrorMessage = "Email is required")]
        [EmailAddress]
        public string? Email { get; set; }

        [Required(ErrorMessage = "Phone number is required")]
        [Phone]
        [StringLength(20)]
        public string? Phone { get; set; }

        [Required(ErrorMessage = "Gender is required")]
        public string? Gender { get; set; } // Male, Female

        [Required(ErrorMessage = "Study level is required")]
        public string? UserType { get; set; } // Undergraduate, Postgraduate

        [Required(ErrorMessage = "Passport number is required")]
        [StringLength(50)]
        public string? PassportNumber { get; set; }

        public string? Program { get; set; }

        [StringLength(500)]
        public string? Message { get; set; }

        [StringLength(50)]
        public string? SelectedPackage { get; set; } // Rahaal Basic, Rahaal Pro, Rahaal Premium

        public string? Status { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string? UserId { get; set; }
        
        public virtual ApplicationUser? User { get; set; }
    }
}
