using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Identity;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize(Roles = "Admin")]
    public class UsersController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        
        public UsersController(UserManager<ApplicationUser> userManager)
        {
            _userManager = userManager;
        }

        public IActionResult Index()
        {
            var users = _userManager.Users.ToList();
            return View(users);
        }

        [HttpPost]
        public async Task<IActionResult> BulkDelete(string[] userIds)
        {
            if (userIds == null || userIds.Length == 0)
            {
                TempData["Error"] = "No users selected";
                return RedirectToAction("Index");
            }

            int deletedCount = 0;
            int errorCount = 0;

            foreach (var userId in userIds)
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user != null)
                {
                    // Don't allow deleting yourself
                    var currentUser = await _userManager.GetUserAsync(User);
                    if (currentUser?.Id == userId)
                    {
                        errorCount++;
                        continue;
                    }

                    var result = await _userManager.DeleteAsync(user);
                    if (result.Succeeded)
                    {
                        deletedCount++;
                    }
                    else
                    {
                        errorCount++;
                    }
                }
            }

            TempData["Success"] = $"Successfully deleted {deletedCount} user(s)";
            if (errorCount > 0)
            {
                TempData["Warning"] = $"Failed to delete {errorCount} user(s)";
            }

            return RedirectToAction("Index");
        }

        [HttpPost]
        public async Task<IActionResult> BulkLock(string[] userIds)
        {
            if (userIds == null || userIds.Length == 0)
            {
                TempData["Error"] = "No users selected";
                return RedirectToAction("Index");
            }

            int lockedCount = 0;
            int errorCount = 0;

            foreach (var userId in userIds)
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user != null)
                {
                    // Don't allow locking yourself
                    var currentUser = await _userManager.GetUserAsync(User);
                    if (currentUser?.Id == userId)
                    {
                        errorCount++;
                        continue;
                    }

                    // Lock for 100 years (effectively permanent)
                    var result = await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.Now.AddYears(100));
                    if (result.Succeeded)
                    {
                        lockedCount++;
                    }
                    else
                    {
                        errorCount++;
                    }
                }
            }

            TempData["Success"] = $"Successfully locked {lockedCount} user(s)";
            if (errorCount > 0)
            {
                TempData["Warning"] = $"Failed to lock {errorCount} user(s)";
            }

            return RedirectToAction("Index");
        }

        [HttpPost]
        public async Task<IActionResult> BulkUnlock(string[] userIds)
        {
            if (userIds == null || userIds.Length == 0)
            {
                TempData["Error"] = "No users selected";
                return RedirectToAction("Index");
            }

            int unlockedCount = 0;
            int errorCount = 0;

            foreach (var userId in userIds)
            {
                var user = await _userManager.FindByIdAsync(userId);
                if (user != null)
                {
                    var result = await _userManager.SetLockoutEndDateAsync(user, null);
                    if (result.Succeeded)
                    {
                        unlockedCount++;
                    }
                    else
                    {
                        errorCount++;
                    }
                }
            }

            TempData["Success"] = $"Successfully unlocked {unlockedCount} user(s)";
            if (errorCount > 0)
            {
                TempData["Warning"] = $"Failed to unlock {errorCount} user(s)";
            }

            return RedirectToAction("Index");
        }

        [HttpPost]
        public async Task<IActionResult> Delete(string id)
        {
            var user = await _userManager.FindByIdAsync(id);
            if (user == null)
            {
                TempData["Error"] = "User not found";
                return RedirectToAction("Index");
            }

            var currentUser = await _userManager.GetUserAsync(User);
            if (currentUser?.Id == id)
            {
                TempData["Error"] = "You cannot delete yourself";
                return RedirectToAction("Index");
            }

            var result = await _userManager.DeleteAsync(user);
            if (result.Succeeded)
            {
                TempData["Success"] = "User deleted successfully";
            }
            else
            {
                TempData["Error"] = "Failed to delete user";
            }

            return RedirectToAction("Index");
        }
    }
}