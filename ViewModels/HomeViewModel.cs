using System.Collections.Generic;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.ViewModels
{
    public class HomeViewModel
    {
        public int UsersCount { get; set; }
        public int ApplicationsCount { get; set; }
        public int ApprovedTestimonialsCount { get; set; }
        public List<Testimonial> LatestTestimonials { get; set; } = new();
    }
}
