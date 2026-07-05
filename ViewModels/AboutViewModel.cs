using System.Collections.Generic;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.ViewModels
{
    public class AboutViewModel
    {
        public Page? Page { get; set; }
        public List<GalleryImage> Gallery { get; set; } = new();
        public List<Testimonial> Testimonials { get; set; } = new();
    }
}
