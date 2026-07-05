using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class Testimonial
    {
        public int Id { get; set; }
        [Required]
        public string? Name { get; set; }
        [Required]
        public string? Content { get; set; }
        [Range(1, 5)]
        public int Rating { get; set; } = 5;
        public bool Approved { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public string? UserId { get; set; } // Link to user who created it
    }
}
