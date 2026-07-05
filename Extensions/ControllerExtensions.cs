using Microsoft.AspNetCore.Mvc;
using System.Globalization;

namespace StudyInEgyptMVC.Extensions
{
    public static class ControllerExtensions
    {
        /// <summary>
        /// Gets the current culture's two-letter ISO language name
        /// </summary>
        public static string GetCurrentCulture(this Controller controller)
        {
            return CultureInfo.CurrentUICulture.TwoLetterISOLanguageName;
        }

        /// <summary>
        /// Returns a localized view based on the current culture
        /// </summary>
        public static IActionResult LocalizedView(this Controller controller, string viewName, object? model = null)
        {
            var culture = controller.GetCurrentCulture();
            return controller.View($"{viewName}.{culture}", model);
        }

        /// <summary>
        /// Sets success message in TempData
        /// </summary>
        public static void SetSuccessMessage(this Controller controller, string message)
        {
            controller.TempData["Success"] = message;
        }

        /// <summary>
        /// Sets error message in TempData
        /// </summary>
        public static void SetErrorMessage(this Controller controller, string message)
        {
            controller.TempData["Error"] = message;
        }

        /// <summary>
        /// Sets warning message in TempData
        /// </summary>
        public static void SetWarningMessage(this Controller controller, string message)
        {
            controller.TempData["Warning"] = message;
        }

        /// <summary>
        /// Sets info message in TempData
        /// </summary>
        public static void SetInfoMessage(this Controller controller, string message)
        {
            controller.TempData["Message"] = message;
        }
    }
}