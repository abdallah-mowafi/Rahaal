using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Services;
using System.Text.RegularExpressions;

namespace StudyInEgyptMVC.Controllers
{
    [Route("Localization")] // keep this controller out of the culture segment to avoid /ar/arLocalization issues
    public class LocalizationController : Controller
    {
        [HttpGet("SetLanguage")]
        public IActionResult SetLanguage(string culture)
        {
            if (string.IsNullOrWhiteSpace(culture)) culture = "ar";

            Response.Cookies.Append(
                CookieRequestCultureProvider.DefaultCookieName,
                CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture)),
                new CookieOptions { Expires = DateTimeOffset.UtcNow.AddYears(1) }
            );

            // Set flag to show packages popup after language change
            TempData["LanguageChanged"] = true;

            // Simpler and robust: always go to the homepage in the selected language.
            // This avoids malformed URLs like /arfr or /ar/fr when switching from nested routes.
            var target = "/" + culture;
            return LocalRedirect(target);
        }

        public class TranslateRequest
        {
            public List<string> Texts { get; set; } = new();
        }

        public class TranslateResponse
        {
            public Dictionary<string, string> Map { get; set; } = new();
        }

        [HttpPost("TranslateBatch")]
        public async Task<IActionResult> TranslateBatch([FromBody] TranslateRequest req, [FromServices] IAutoTranslator translator)
        {
            if (req?.Texts == null || req.Texts.Count == 0) return BadRequest();
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture?.Name ?? "en";

            var distinct = req.Texts.Where(t => !string.IsNullOrWhiteSpace(t))
                                     .Select(t => t.Trim())
                                     .Distinct()
                                     .ToList();
            var map = new Dictionary<string, string>();
            foreach (var t in distinct)
            {
                var tr = await translator.TranslateAsync(t, culture, HttpContext.RequestAborted);
                map[t] = tr;
            }
            return Ok(new TranslateResponse { Map = map });
        }
    }
}
