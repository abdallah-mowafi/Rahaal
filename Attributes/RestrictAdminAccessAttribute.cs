using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using StudyInEgyptMVC.Services;

namespace StudyInEgyptMVC.Attributes
{
    /// <summary>
    /// Authorization attribute that restricts access for admin users
    /// </summary>
    public class RestrictAdminAccessAttribute : ActionFilterAttribute
    {
        public string? RedirectAction { get; set; } = "Index";
        public string? RedirectController { get; set; } = "Admin";
        public string? ErrorMessage { get; set; }

        public override async Task OnActionExecutionAsync(ActionExecutingContext context, ActionExecutionDelegate next)
        {
            var roleValidationService = context.HttpContext.RequestServices.GetService<IRoleValidationService>();
            var auditLogger = context.HttpContext.RequestServices.GetService<IAuditLoggingService>();

            if (roleValidationService != null && await roleValidationService.IsAdminUserAsync(context.HttpContext.User))
            {
                // Log the attempt
                auditLogger?.LogAdminRequestAttempt(
                    context.HttpContext.User, 
                    $"RestrictedAccess_{context.ActionDescriptor.DisplayName}",
                    $"{context.HttpContext.Request.Method} {context.HttpContext.Request.Path}");

                // Handle the restriction
                if (context.HttpContext.Request.Headers["X-Requested-With"] == "XMLHttpRequest")
                {
                    // AJAX request - return JSON
                    context.Result = new JsonResult(new
                    {
                        success = false,
                        message = ErrorMessage ?? "Admin users cannot access this functionality.",
                        isAdmin = true,
                        redirectUrl = $"/{RedirectController}/{RedirectAction}"
                    });
                }
                else
                {
                    // Regular request - redirect
                    context.Result = new RedirectToActionResult(RedirectAction, RedirectController, null);
                }

                return;
            }

            await next();
        }
    }
}