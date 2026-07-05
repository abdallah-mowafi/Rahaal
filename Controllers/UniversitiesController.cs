using Microsoft.AspNetCore.Mvc;
using System.IO;

namespace StudyInEgyptMVC.Controllers
{
    public class UniversitiesController : Controller
    {
        public IActionResult Index()
        {
            var jsonPath = Path.Combine(Directory.GetCurrentDirectory(), "universities.eg.json");
            string json = "[]";
            try
            {
                if (System.IO.File.Exists(jsonPath))
                {
                    json = System.IO.File.ReadAllText(jsonPath);
                }
            }
            catch { }

            ViewBag.UniversitiesJson = json;
            
            // Get current language
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Index.{culture}");
        }
    }
}
