using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Controllers
{
    public class ApplicationsController : Controller
    {
        private readonly ApplicationDbContext _db;
        public ApplicationsController(ApplicationDbContext db) { _db = db; }

        [Authorize]
        public IActionResult Create()
        {
            return View();
        }

        [HttpPost]
        [Authorize]
        public IActionResult Create(ApplicationForm vm)
        {
            if (!ModelState.IsValid) return View(vm);
            // populate UserType from logged in user's claim if possible
            _db.Applications.Add(vm);
            _db.SaveChanges();
            TempData["Message"] = "تم إرسال الطلب";
            return RedirectToAction("Index", "Home");
        }
    }
}
