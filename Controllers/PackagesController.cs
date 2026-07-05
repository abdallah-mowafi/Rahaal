using Microsoft.AspNetCore.Mvc;

namespace StudyInEgyptMVC.Controllers
{
    public class PackagesController : Controller
    {
        public IActionResult Index()
        {
            // Get current language
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Packages.{culture}");
        }
    }
}
