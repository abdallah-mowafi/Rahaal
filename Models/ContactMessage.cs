using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class ContactMessage
    {
        public int Id { get; set; }
        [Required]
        public string? Name { get; set; }
        [Required]
        public string? Email { get; set; }
        public string? Phone { get; set; }
        [Required]
        public string? Message { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
