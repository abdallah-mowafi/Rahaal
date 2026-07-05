using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Attributes;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Services;
using StudyInEgyptMVC.ViewModels;
using System.Security.Claims;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize(Roles = "Admin")]
    [RequirePermission(PermissionModule.Settings, PermissionAction.View)]
    public class AdminPermissionsController : Controller
    {
        private readonly IAdminPermissionService _permissionService;
        private readonly ILogger<AdminPermissionsController> _logger;
        
        public AdminPermissionsController(
            IAdminPermissionService permissionService,
            ILogger<AdminPermissionsController> logger)
        {
            _permissionService = permissionService;
            _logger = logger;
        }
        
        [HttpGet]
        public async Task<IActionResult> Index()
        {
            try
            {
                var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(currentUserId))
                {
                    return Unauthorized();
                }
                
                var canManage = await _permissionService.CanManagePermissionsAsync(currentUserId);
                if (!canManage)
                {
                    return View("AccessDenied");
                }
                
                var viewModel = new AdminPermissionsViewModel
                {
                    AvailableModules = Enum.GetValues<PermissionModule>().ToList(),
                    AvailableActions = Enum.GetValues<PermissionAction>().ToList()
                };
                
                return View(viewModel);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error loading admin permissions page");
                return View("Error");
            }
        }
        
        [HttpGet]
        public async Task<IActionResult> GetAdminPermissions(string adminId)
        {
            try
            {
                var permissions = await _permissionService.GetPermissionsByModuleAsync(adminId);
                return Json(new { success = true, permissions });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving permissions for admin {AdminId}", adminId);
                return Json(new { success = false, message = "Failed to retrieve permissions" });
            }
        }
        
        [HttpPost]
        [RequirePermission(PermissionModule.Settings, PermissionAction.Edit)]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> GrantPermission([FromBody] GrantPermissionRequest request)
        {
            try
            {
                var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(currentUserId))
                {
                    return Json(new { success = false, message = "User not authenticated" });
                }
                
                var result = await _permissionService.GrantPermissionAsync(
                    request.AdminId, 
                    request.Module, 
                    request.Action, 
                    currentUserId, 
                    request.Notes);
                
                return Json(new { success = result.IsSuccess, message = result.IsSuccess ? "Permission granted successfully" : result.Error });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error granting permission");
                return Json(new { success = false, message = "Failed to grant permission" });
            }
        }
        
        [HttpPost]
        [RequirePermission(PermissionModule.Settings, PermissionAction.Edit)]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> RevokePermission([FromBody] RevokePermissionRequest request)
        {
            try
            {
                var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(currentUserId))
                {
                    return Json(new { success = false, message = "User not authenticated" });
                }
                
                var result = await _permissionService.RevokePermissionAsync(
                    request.AdminId, 
                    request.Module, 
                    request.Action, 
                    currentUserId);
                
                return Json(new { success = result.IsSuccess, message = result.IsSuccess ? "Permission revoked successfully" : result.Error });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error revoking permission");
                return Json(new { success = false, message = "Failed to revoke permission" });
            }
        }
        
        [HttpPost]
        [RequirePermission(PermissionModule.Settings, PermissionAction.Edit)]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> BulkUpdatePermissions([FromBody] BulkUpdatePermissionsRequest request)
        {
            try
            {
                var currentUserId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                if (string.IsNullOrEmpty(currentUserId))
                {
                    return Json(new { success = false, message = "User not authenticated" });
                }
                
                var permissions = request.Permissions.Select(p => 
                    (p.Module, p.Action, p.IsGranted)).ToList();
                
                var result = await _permissionService.BulkUpdatePermissionsAsync(
                    request.AdminId, 
                    permissions, 
                    currentUserId);
                
                return Json(new { success = result.IsSuccess, message = result.IsSuccess ? "Permissions updated successfully" : result.Error });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error during bulk permission update");
                return Json(new { success = false, message = "Failed to update permissions" });
            }
        }
        
        [HttpGet]
        public async Task<IActionResult> AuditTrail(string adminId)
        {
            try
            {
                var auditTrail = await _permissionService.GetPermissionAuditTrailAsync(adminId);
                return Json(new { success = true, auditTrail });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error retrieving audit trail for admin {AdminId}", adminId);
                return Json(new { success = false, message = "Failed to retrieve audit trail" });
            }
        }
    }
    
    // Request DTOs
    public class GrantPermissionRequest
    {
        public string AdminId { get; set; } = string.Empty;
        public PermissionModule Module { get; set; }
        public PermissionAction Action { get; set; }
        public string? Notes { get; set; }
    }
    
    public class RevokePermissionRequest
    {
        public string AdminId { get; set; } = string.Empty;
        public PermissionModule Module { get; set; }
        public PermissionAction Action { get; set; }
    }
    
    public class BulkUpdatePermissionsRequest
    {
        public string AdminId { get; set; } = string.Empty;
        public List<PermissionUpdateItem> Permissions { get; set; } = new();
    }
    
    public class PermissionUpdateItem
    {
        public PermissionModule Module { get; set; }
        public PermissionAction Action { get; set; }
        public bool IsGranted { get; set; }
    }
}