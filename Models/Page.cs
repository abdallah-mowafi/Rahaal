using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Models
{
    public class Page
    {
        public int Id { get; set; }
        [Required]
        public string? Title { get; set; }
        [Required]
        public string? Slug { get; set; }
        public string? Content { get; set; }
        public string? ImagePath { get; set; }
    }
}
