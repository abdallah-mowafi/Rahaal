using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize]
    public class MessagesController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public MessagesController(ApplicationDbContext context, UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // GET: Messages
        public async Task<IActionResult> Index()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
            {
                return RedirectToAction("Login", "Account");
            }

            var messages = await _context.StudentMessages
                .Where(m => m.UserId == user.Id)
                .OrderByDescending(m => m.CreatedAt)
                .Include(m => m.Admin)
                .ToListAsync();

            // Count unread messages
            ViewBag.UnreadCount = messages.Count(m => !m.IsRead);
            ViewBag.TotalCount = messages.Count;

            return View(messages);
        }

        // GET: Messages/Details/5
        public async Task<IActionResult> Details(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var user = await _userManager.GetUserAsync(User);
            var message = await _context.StudentMessages
                .Include(m => m.Admin)
                .FirstOrDefaultAsync(m => m.Id == id && m.UserId == user.Id);

            if (message == null)
            {
                return NotFound();
            }

            // Mark as read
            if (!message.IsRead)
            {
                message.IsRead = true;
                message.ReadAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }

            return View(message);
        }

        // POST: Messages/MarkAsRead/5
        [HttpPost]
        public async Task<IActionResult> MarkAsRead(int id)
        {
            var user = await _userManager.GetUserAsync(User);
            var message = await _context.StudentMessages
                .FirstOrDefaultAsync(m => m.Id == id && m.UserId == user.Id);

            if (message != null && !message.IsRead)
            {
                message.IsRead = true;
                message.ReadAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
            }

            return RedirectToAction(nameof(Index));
        }

        // POST: Messages/MarkAllAsRead
        [HttpPost]
        public async Task<IActionResult> MarkAllAsRead()
        {
            var user = await _userManager.GetUserAsync(User);
            var unreadMessages = await _context.StudentMessages
                .Where(m => m.UserId == user.Id && !m.IsRead)
                .ToListAsync();

            foreach (var message in unreadMessages)
            {
                message.IsRead = true;
                message.ReadAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
            return RedirectToAction(nameof(Index));
        }

        // POST: Messages/Delete/5
        [HttpPost]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _userManager.GetUserAsync(User);
            var message = await _context.StudentMessages
                .FirstOrDefaultAsync(m => m.Id == id && m.UserId == user.Id);

            if (message != null)
            {
                _context.StudentMessages.Remove(message);
                await _context.SaveChangesAsync();
            }

            return RedirectToAction(nameof(Index));
        }

        // GET: Unread Count (for AJAX)
        [HttpGet]
        public async Task<IActionResult> GetUnreadCount()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
            {
                return Json(new { count = 0 });
            }

            var count = await _context.StudentMessages
                .Where(m => m.UserId == user.Id && !m.IsRead)
                .CountAsync();

            return Json(new { count });
        }

        // POST: Messages/SendToStudent
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> SendToStudent(string recipientId, string recipientName, string recipientEmail, string type, string title, string content)
        {
            var admin = await _userManager.GetUserAsync(User);
            
            var message = new StudentMessage
            {
                UserId = recipientId,
                AdminId = admin.Id,
                Type = type,
                Title = title,
                Content = content,
                IsRead = false,
                CreatedAt = DateTime.UtcNow
            };

            _context.StudentMessages.Add(message);
            await _context.SaveChangesAsync();

            TempData["Success"] = $"Message sent successfully to {recipientName}!";
            return RedirectToAction("AdminIndex", "Admission");
        }
    }
}
