using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Services;
using System.Security.Claims;

namespace StudyInEgyptMVC.Attributes
{
    /// <summary>
    /// Authorization attribute that checks for specific admin permissions
    /// </summary>
    public class RequirePermissionAttribute : Attribute, IAsyncAuthorizationFilter
    {
        private readonly PermissionModule _module;
        private readonly PermissionAction _action;
        
        public RequirePermissionAttribute(PermissionModule module, PermissionAction action)
        {
            _module = module;
            _action = action;
        }
        
        public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
        {
            // Check if user is authenticated
            if (!context.HttpContext.User.Identity?.IsAuthenticated == true)
            {
                context.Result = new UnauthorizedResult();
                return;
            }
            
            // Get user ID
            var userId = context.HttpContext.User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                context.Result = new UnauthorizedResult();
                return;
            }
            
            // Check if user is admin
            if (!context.HttpContext.User.IsInRole("Admin"))
            {
                context.Result = new ForbidResult();
                return;
            }
            
            // Get permission service
            var permissionService = context.HttpContext.RequestServices.GetService<IAdminPermissionService>();
            if (permissionService == null)
            {
                context.Result = new StatusCodeResult(500);
                return;
            }
            
            // Check permission
            var hasPermission = await permissionService.HasPermissionAsync(userId, _module, _action);
            if (!hasPermission)
            {
                // Return JSON for AJAX requests, redirect for regular requests
                if (context.HttpContext.Request.Headers["X-Requested-With"] == "XMLHttpRequest")
                {
                    context.Result = new JsonResult(new { 
                        success = false, 
                        message = $"Access denied. Required permission: {_module}.{_action}" 
                    })
                    {
                        StatusCode = 403
                    };
                }
                else
                {
                    context.Result = new ViewResult
                    {
                        ViewName = "AccessDenied",
                        ViewData = new Microsoft.AspNetCore.Mvc.ViewFeatures.ViewDataDictionary(
                            new Microsoft.AspNetCore.Mvc.ModelBinding.EmptyModelMetadataProvider(),
                            new Microsoft.AspNetCore.Mvc.ModelBinding.ModelStateDictionary())
                        {
                            ["RequiredModule"] = _module.ToString(),
                            ["RequiredAction"] = _action.ToString()
                        }
                    };
                }
            }
        }
    }
}