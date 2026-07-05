using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.ViewModels;
using StudyInEgyptMVC.Data;
using Microsoft.EntityFrameworkCore;

namespace StudyInEgyptMVC.Services
{
    public interface IHomeService
    {
        Task<HomeViewModel> GetHomeViewModelAsync();
        Task<AboutViewModel> GetAboutViewModelAsync(string culture);
        Task<Result> SubmitContactMessageAsync(ContactMessage message);
        Task<Result> SubmitTestimonialAsync(Testimonial testimonial, string userId);
    }


}