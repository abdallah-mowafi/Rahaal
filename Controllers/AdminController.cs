using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;
using Microsoft.AspNetCore.Identity;
using StudyInEgyptMVC.Services;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize(Roles = "Admin")]
    public class AdminController : Controller
    {
        private readonly ApplicationDbContext _db;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IImageUploadService _imageUploadService;
        private readonly IGalleryService _galleryService;
        private readonly ILogger<AdminController> _logger;
        private readonly IPerformanceMonitor _performanceMonitor;
        
        public AdminController(
            ApplicationDbContext db, 
            UserManager<ApplicationUser> userManager, 
            IImageUploadService imageUploadService,
            IGalleryService galleryService,
            ILogger<AdminController> logger,
            IPerformanceMonitor performanceMonitor) 
        { 
            _db = db; 
            _userManager = userManager; 
            _imageUploadService = imageUploadService;
            _galleryService = galleryService;
            _logger = logger;
            _performanceMonitor = performanceMonitor;
        }

        public async Task<IActionResult> Index()
        {
            try
            {
                var vm = new StudyInEgyptMVC.ViewModels.AdminSummaryViewModel
                {
                    UsersCount = await _userManager.Users.CountAsync(),
                    ApplicationsCount = await _db.Applications.CountAsync(),
                    MessagesCount = await _db.ContactMessages.CountAsync()
                };
                
                var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
                return View($"Index.{culture}", vm);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading admin dashboard");
                TempData["Error"] = "Failed to load dashboard data.";
                return View("Error");
            }
        }


        public async Task<IActionResult> Applications()
        {
            try
            {
                var apps = await _db.Applications
                    .OrderByDescending(a => a.CreatedAt)
                    .ToListAsync();
                
                var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
                return View($"Applications.{culture}", apps);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading applications");
                TempData["Error"] = "Failed to load applications.";
                return RedirectToAction("Index");
            }
        }

        public async Task<IActionResult> ContactMessages()
        {
            try
            {
                var msgs = await _db.ContactMessages
                    .OrderByDescending(m => m.CreatedAt)
                    .ToListAsync();
                
                var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
                return View($"ContactMessages.{culture}", msgs);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading contact messages");
                TempData["Error"] = "Failed to load messages.";
                return RedirectToAction("Index");
            }
        }

        // Enhanced Gallery management
        public async Task<IActionResult> Gallery(int page = 1, int pageSize = 20)
        {
            var images = await _db.GalleryImages
                .OrderBy(g => g.SortOrder)
                .ThenByDescending(g => g.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
            
            ViewBag.CurrentPage = page;
            ViewBag.TotalImages = await _db.GalleryImages.CountAsync();
            ViewBag.TotalPages = (int)Math.Ceiling((double)ViewBag.TotalImages / pageSize);
            
            return View(images);
        }

        [HttpGet]
        public IActionResult AddImage()
        {
            return View();
        }

        [HttpPost]
        [RequestSizeLimit(104857600)] // 100MB
        [RequestFormLimits(MultipartBodyLengthLimit = 104857600)]
        public async Task<IActionResult> UploadImages(IFormFileCollection files, string? caption)
        {
            var validationResult = ValidateUploadRequest(files);
            if (!validationResult.IsValid)
            {
                TempData["Error"] = validationResult.ErrorMessage;
                return RedirectToAction("Gallery");
            }

            try
            {
                var result = await ProcessImageUpload(files, caption);
                SetTempDataFromResult(result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading images");
                TempData["Error"] = GetUserFriendlyErrorMessage(ex);
            }

            return RedirectToAction("Gallery");
        }

        private (bool IsValid, string ErrorMessage) ValidateUploadRequest(IFormFileCollection files)
        {
            if (!ModelState.IsValid)
                return (false, "Invalid form data.");
            
            if (files == null || files.Count == 0)
                return (false, "Please select at least one image to upload.");
            
            return (true, string.Empty);
        }

        private async Task<UploadResult> ProcessImageUpload(IFormFileCollection files, string? caption)
        {
            return files.Count == 1 
                ? await _imageUploadService.UploadImageAsync(files[0], caption)
                : await _imageUploadService.UploadMultipleImagesAsync(files);
        }

        private void SetTempDataFromResult(UploadResult result)
        {
            if (result.Success)
            {
                TempData["Success"] = result.Message;
                if (result.Errors.Any())
                {
                    TempData["Warning"] = "Some files had errors: " + string.Join(", ", result.Errors);
                }
            }
            else
            {
                TempData["Error"] = result.Message + (result.Errors.Any() ? " " + string.Join(", ", result.Errors) : "");
            }
        }

        private static string GetUserFriendlyErrorMessage(Exception ex)
        {
            return ex.Message.Contains("memory") || ex.Message.Contains("size")
                ? "File size is too large. Maximum allowed size is 100MB. Please compress your image and try again."
                : "An error occurred while uploading images. Please try again.";
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteImage(int id)
        {
            if (id <= 0)
            {
                TempData["Error"] = "Invalid image ID.";
                return RedirectToAction("Gallery");
            }

            try
            {
                var success = await _imageUploadService.DeleteImageAsync(id);
                TempData[success ? "Success" : "Error"] = success 
                    ? "Image deleted successfully!" 
                    : "Failed to delete image. It may have already been removed.";
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting image with ID {ImageId}", id);
                TempData["Error"] = "An error occurred while deleting the image.";
            }
            
            return RedirectToAction("Gallery");
        }

        [HttpPost]
        public async Task<IActionResult> BulkDeleteImages([FromBody] int[] imageIds)
        {
            if (imageIds == null || imageIds.Length == 0)
            {
                return Json(new { success = false, message = "No images selected" });
            }

            try
            {
                // Use the gallery service for better performance and proper error handling
                var result = await _galleryService.BulkDeleteImagesAsync(imageIds);
                
                if (result.IsSuccess)
                {
                    return Json(new { 
                        success = true, 
                        message = $"Successfully deleted {result.Value} images" 
                    });
                }
                else
                {
                    return Json(new { 
                        success = false, 
                        message = result.Error,
                        errors = result.Errors 
                    });
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during bulk delete operation for images: {ImageIds}", string.Join(",", imageIds));
                return Json(new { success = false, message = "An error occurred during bulk delete operation" });
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateImageOrder([FromBody] int[] imageIds)
        {
            if (imageIds == null || imageIds.Length == 0)
            {
                return Json(new { success = false, message = "No image IDs provided" });
            }

            try
            {
                var sortOrderMap = imageIds
                    .Select((id, index) => new { Id = id, Order = index + 1 })
                    .ToDictionary(x => x.Id, x => x.Order);

                // If using repository pattern:
                // await _galleryRepository.UpdateSortOrdersAsync(sortOrderMap);
                
                // Current implementation:
                foreach (var kvp in sortOrderMap)
                {
                    var image = await _db.GalleryImages.FindAsync(kvp.Key);
                    if (image != null)
                    {
                        image.SortOrder = kvp.Value;
                        image.UpdatedAt = DateTime.UtcNow;
                    }
                }
                
                await _db.SaveChangesAsync();
                return Json(new { success = true, message = "Order updated successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update image order for images: {ImageIds}", string.Join(",", imageIds));
                return Json(new { success = false, message = "Failed to update order. Please try again." });
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UpdateImageCaption(int id, [Required] string caption)
        {
            if (id <= 0)
            {
                return Json(new { success = false, message = "Invalid image ID" });
            }

            if (!ModelState.IsValid)
            {
                return Json(new { success = false, message = "Caption is required" });
            }

            try
            {
                var image = await _db.GalleryImages.FindAsync(id);
                if (image == null)
                {
                    _logger.LogWarning("Attempt to update caption for non-existent image {ImageId}", id);
                    return Json(new { success = false, message = "Image not found" });
                }

                image.Caption = caption?.Trim();
                image.UpdatedAt = DateTime.UtcNow;
                await _db.SaveChangesAsync();

                _logger.LogInformation("Caption updated for image {ImageId}", id);
                return Json(new { success = true, message = "Caption updated successfully" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update caption for image {ImageId}", id);
                return Json(new { success = false, message = "Failed to update caption. Please try again." });
            }
        }

        // Comments/Testimonials management
        public async Task<IActionResult> Testimonials()
        {
            try
            {
                var list = await _db.Testimonials
                    .OrderByDescending(t => t.CreatedAt)
                    .ToListAsync();
                return View(list);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading testimonials");
                TempData["Error"] = "Failed to load testimonials.";
                return RedirectToAction("Index");
            }
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> ApproveTestimonial(int id)
        {
            if (id <= 0)
            {
                TempData["Error"] = "Invalid testimonial ID.";
                return RedirectToAction("Testimonials");
            }

            try
            {
                var testimonial = await _db.Testimonials.FindAsync(id);
                if (testimonial != null)
                {
                    testimonial.Approved = true;
                    await _db.SaveChangesAsync();
                    TempData["Success"] = "Comment approved successfully";
                    _logger.LogInformation("Testimonial {Id} approved by admin", id);
                }
                else
                {
                    TempData["Error"] = "Testimonial not found.";
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error approving testimonial {Id}", id);
                TempData["Error"] = "Failed to approve comment.";
            }
            
            return RedirectToAction("Testimonials");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> UnapproveTestimonial(int id)
        {
            if (id <= 0)
            {
                TempData["Error"] = "Invalid testimonial ID.";
                return RedirectToAction("Testimonials");
            }

            try
            {
                var testimonial = await _db.Testimonials.FindAsync(id);
                if (testimonial != null)
                {
                    testimonial.Approved = false;
                    await _db.SaveChangesAsync();
                    TempData["Success"] = "Comment hidden successfully";
                    _logger.LogInformation("Testimonial {Id} unapproved by admin", id);
                }
                else
                {
                    TempData["Error"] = "Testimonial not found.";
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error unapproving testimonial {Id}", id);
                TempData["Error"] = "Failed to hide comment.";
            }
            
            return RedirectToAction("Testimonials");
        }

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> DeleteTestimonial(int id)
        {
            if (id <= 0)
            {
                TempData["Error"] = "Invalid testimonial ID.";
                return RedirectToAction("Testimonials");
            }

            try
            {
                var testimonial = await _db.Testimonials.FindAsync(id);
                if (testimonial != null)
                {
                    _db.Testimonials.Remove(testimonial);
                    await _db.SaveChangesAsync();
                    TempData["Success"] = "Comment deleted successfully";
                    _logger.LogInformation("Testimonial {Id} deleted by admin", id);
                }
                else
                {
                    TempData["Error"] = "Testimonial not found.";
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting testimonial {Id}", id);
                TempData["Error"] = "Failed to delete comment.";
            }
            
            return RedirectToAction("Testimonials");
        }

        // Send Message to Student
        [HttpGet]
        public IActionResult SendMessage(int applicationId)
        {
            var app = _db.Applications.Find(applicationId);
            if (app == null)
            {
                TempData["Error"] = "Application not found";
                return RedirectToAction("Applications");
            }

            ViewBag.ApplicationId = applicationId;
            ViewBag.StudentName = app.StudentName;
            ViewBag.StudentEmail = app.Email;
            ViewBag.UserId = app.UserId;
            
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> SendMessage(int applicationId, string title, string content, string type = "Info")
        {
            var app = _db.Applications.Find(applicationId);
            if (app == null)
            {
                TempData["Error"] = "Application not found";
                return RedirectToAction("Applications");
            }

            if (string.IsNullOrEmpty(app.UserId))
            {
                TempData["Error"] = "This application is not linked to a user account";
                return RedirectToAction("Applications");
            }

            var admin = await _userManager.GetUserAsync(User);
            
            var message = new StudentMessage
            {
                UserId = app.UserId,
                AdminId = admin.Id,
                Type = type,
                Title = title,
                Content = content,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _db.StudentMessages.Add(message);
            await _db.SaveChangesAsync();

            TempData["Success"] = $"Message sent successfully to {app.StudentName}!";
            return RedirectToAction("Applications");
        }

        // Performance monitoring
        public async Task<IActionResult> PerformanceReport()
        {
            try
            {
                var report = await _performanceMonitor.GetReportAsync(TimeSpan.FromHours(24));
                return View(report);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error generating performance report");
                TempData["Error"] = "Failed to generate performance report.";
                return RedirectToAction("Index");
            }
        }

        [HttpPost]
        public async Task<IActionResult> GetPerformanceData(int hours = 24)
        {
            try
            {
                var report = await _performanceMonitor.GetReportAsync(TimeSpan.FromHours(hours));
                return Json(new { success = true, data = report });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error getting performance data");
                return Json(new { success = false, message = "Failed to get performance data" });
            }
        }
    }
}
