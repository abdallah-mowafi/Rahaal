using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Data;

namespace StudyInEgyptMVC.Controllers
{
    public class TestUsersController : Controller
    {
        private readonly ApplicationDbContext _db;

        public TestUsersController(ApplicationDbContext db)
        {
            _db = db;
        }

        // اعرض جميع المستخدمين - للاختبار فقط
        public async Task<IActionResult> ShowAllUsers()
        {
            var users = await _db.Users
                .Select(u => new
                {
                    u.Id,
                    u.Email,
                    u.FullName,
                    u.PhoneNumber,
                    u.UserType,
                    u.EmailConfirmed,
                    CreatedDate = u.LastLoginDate ?? DateTime.Now
                })
                .ToListAsync();

            ViewBag.Users = users;
            return View();
        }
    }
}
