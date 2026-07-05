using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.ViewModels;
using StudyInEgyptMVC.Data;
using Microsoft.EntityFrameworkCore;

namespace StudyInEgyptMVC.Services
{
    public class HomeService : IHomeService
    {
        private readonly ApplicationDbContext _db;
        private readonly IGalleryService _galleryService;
        private readonly ILogger<HomeService> _logger;

        public HomeService(
            ApplicationDbContext db,
            IGalleryService galleryService,
            ILogger<HomeService> logger)
        {
            _db = db;
            _galleryService = galleryService;
            _logger = logger;
        }

        public async Task<HomeViewModel> GetHomeViewModelAsync()
        {
            try
            {
                return new HomeViewModel
                {
                    UsersCount = await _db.Users.CountAsync(),
                    ApplicationsCount = await _db.Applications.CountAsync(),
                    ApprovedTestimonialsCount = await _db.Testimonials.CountAsync(t => t.Approved),
                    LatestTestimonials = await _db.Testimonials
                        .Where(t => t.Approved)
                        .OrderByDescending(t => t.CreatedAt)
                        .Take(4)
                        .ToListAsync()
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating home view model");
                return new HomeViewModel(); // Return empty model on error
            }
        }

        public async Task<AboutViewModel> GetAboutViewModelAsync(string culture)
        {
            try
            {
                var page = await _db.Pages.FirstOrDefaultAsync(p => p.Slug == "about");
                var galleryResult = await _galleryService.GetPublicGalleryAsync(culture);
                var testimonials = await _db.Testimonials
                    .Where(t => t.Approved)
                    .OrderByDescending(t => t.CreatedAt)
                    .ToListAsync();

                return new AboutViewModel
                {
                    Page = page,
                    Gallery = galleryResult.IsSuccess ? galleryResult.Value! : new List<GalleryImage>(),
                    Testimonials = testimonials
                };
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating about view model");
                return new AboutViewModel
                {
                    Gallery = new List<GalleryImage>(),
                    Testimonials = new List<Testimonial>()
                };
            }
        }

        public async Task<Result> SubmitContactMessageAsync(ContactMessage message)
        {
            try
            {
                message.CreatedAt = DateTime.UtcNow;
                _db.ContactMessages.Add(message);
                await _db.SaveChangesAsync();
                
                _logger.LogInformation("Contact message submitted from {Email}", message.Email);
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving contact message from {Email}", message.Email);
                return Result.Failure("Failed to submit contact message", ErrorType.ServerError);
            }
        }

        public async Task<Result> SubmitTestimonialAsync(Testimonial testimonial, string userId)
        {
            try
            {
                if (string.IsNullOrWhiteSpace(testimonial.Name) || string.IsNullOrWhiteSpace(testimonial.Content))
                {
                    return Result.ValidationFailure("Name and content are required", new[] { "Please enter your name and comment" });
                }

                if (testimonial.Rating < 1 || testimonial.Rating > 5)
                {
                    return Result.ValidationFailure("Invalid rating", new[] { "Please select a rating between 1 and 5" });
                }

                testimonial.Id = 0;
                testimonial.Approved = false;
                testimonial.UserId = userId;
                testimonial.CreatedAt = DateTime.UtcNow;
                
                _db.Testimonials.Add(testimonial);
                await _db.SaveChangesAsync();
                
                _logger.LogInformation("Testimonial submitted by user {UserId}", userId);
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error saving testimonial for user {UserId}", userId);
                return Result.Failure("Failed to submit testimonial", ErrorType.ServerError);
            }
        }
    }
}