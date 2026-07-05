using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.ViewModels
{
    public class AdminPermissionsViewModel
    {
        public List<PermissionModule> AvailableModules { get; set; } = new();
        public List<PermissionAction> AvailableActions { get; set; } = new();
        public Dictionary<PermissionModule, List<AdminPermission>> AdminPermissions { get; set; } = new();
        public List<ApplicationUser> AdminUsers { get; set; } = new();
        public string? SelectedAdminId { get; set; }
        public bool CanManagePermissions { get; set; }
    }
    
    public class PermissionMatrixViewModel
    {
        public string AdminId { get; set; } = string.Empty;
        public string AdminName { get; set; } = string.Empty;
        public Dictionary<PermissionModule, Dictionary<PermissionAction, bool>> PermissionMatrix { get; set; } = new();
        public List<PermissionModule> Modules { get; set; } = new();
        public List<PermissionAction> Actions { get; set; } = new();
    }
}