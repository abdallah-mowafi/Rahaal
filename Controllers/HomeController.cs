using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.ViewModels;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Services;
using StudyInEgyptMVC.Extensions;
using System.Linq;
using System.Security.Claims;
using Microsoft.EntityFrameworkCore;

namespace StudyInEgyptMVC.Controllers
{
    // وحدة تحكم الصفحة الرئيسية - تتعامل مع طلبات الصفحة الرئيسية والصفحات الأساسية الأخرى
    public class HomeController : Controller
    {
        // قاعدة البيانات للتطبيق
        private readonly ApplicationDbContext _db;
        private readonly IHomeService _homeService;
        private readonly ILogger<HomeController> _logger;
        
        public HomeController(
            ApplicationDbContext db, 
            IHomeService homeService,
            ILogger<HomeController> logger) 
        { 
            _db = db; 
            _homeService = homeService;
            _logger = logger;
        }

        // إجراء الصفحة الرئيسية - يعرض الصفحة الرئيسية للموقع
        public async Task<IActionResult> Index()
        {
            var vm = await _homeService.GetHomeViewModelAsync();
            return this.LocalizedView("Index", vm);
        }

        public async Task<IActionResult> About()
        {
            var culture = this.GetCurrentCulture();
            var vm = await _homeService.GetAboutViewModelAsync(culture);
            
            // Pass user full name for the testimonial form
            if (User.Identity?.IsAuthenticated == true)
            {
                await SetUserFullNameAsync();
            }
            
            return this.LocalizedView("About", vm);
        }

        public IActionResult Services()
        {
            return this.LocalizedView("Services");
        }

        public IActionResult AnimationsDemo()
        {
            return View();
        }

        [HttpGet]
        public IActionResult Contact()
        {
            return this.LocalizedView("Contact");
        }

        [HttpPost]
        public async Task<IActionResult> Contact(StudyInEgyptMVC.Models.ContactMessage msg)
        {
            if (!ModelState.IsValid)
            {
                return this.LocalizedView("Contact", msg);
            }

            var result = await _homeService.SubmitContactMessageAsync(msg);
            if (result.IsSuccess)
            {
                this.SetInfoMessage("تم إرسال رسالتك. شكراً");
                return RedirectToAction("Contact");
            }
            else
            {
                ModelState.AddModelError("", "حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.");
                return this.LocalizedView("Contact", msg);
            }
        }

        [HttpPost]
        [Authorize]
        public async Task<IActionResult> SubmitTestimonial(Testimonial t)
        {
            if (!User.Identity?.IsAuthenticated == true)
            {
                this.SetErrorMessage("Please login to add a comment");
                return RedirectToAction("Login", "Account");
            }

            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                this.SetErrorMessage("Unable to identify user");
                return RedirectToAction("About");
            }

            var result = await _homeService.SubmitTestimonialAsync(t, userId);
            if (result.IsSuccess)
            {
                this.SetInfoMessage("Your comment has been submitted and is awaiting approval");
            }
            else
            {
                this.SetErrorMessage(result.Error);
            }
            
            return RedirectToAction("About");
        }

        #region Helper Methods

        private async Task SetUserFullNameAsync()
        {
            var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!string.IsNullOrEmpty(userId))
            {
                var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == userId);
                ViewBag.UserFullName = user?.FullName ?? User.Identity?.Name ?? "User";
            }
        }

        #endregion
    }
}
