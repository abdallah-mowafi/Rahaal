using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize]
    public class DashboardController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly ApplicationDbContext _db;
        public DashboardController(UserManager<ApplicationUser> userManager, ApplicationDbContext db)
        {
            _userManager = userManager; _db = db;
        }

        public async Task<IActionResult> UniversityDashboard()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null || user.UserType != "University") return Forbid();

            var apps = _db.Applications.Where(a => a.UserType == "University").OrderByDescending(a => a.CreatedAt).ToList();
            return View(apps);
        }

        public async Task<IActionResult> StudentMessages()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null || (user.UserType != "University" && user.UserType != "PostGraduate")) return Forbid();

            var apps = _db.Applications.Where(a => a.UserType == user.UserType).OrderByDescending(a => a.CreatedAt).ToList();
            ViewBag.User = user;
            return View(apps);
        }

    }
}
