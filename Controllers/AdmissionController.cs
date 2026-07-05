using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Services;
using Microsoft.Extensions.Localization;
using StudyInEgyptMVC.Resources;
using StudyInEgyptMVC.Attributes;

namespace StudyInEgyptMVC.Controllers
{
    [Authorize]
    public class AdmissionController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IRoleValidationService _roleValidationService;
        private readonly IStringLocalizer<SharedResource> _localizer;
        private readonly ILogger<AdmissionController> _logger;
        private readonly IAuditLoggingService _auditLogger;

        public AdmissionController(
            ApplicationDbContext context, 
            UserManager<ApplicationUser> userManager,
            IRoleValidationService roleValidationService,
            IStringLocalizer<SharedResource> localizer,
            ILogger<AdmissionController> logger,
            IAuditLoggingService auditLogger)
        {
            _context = context;
            _userManager = userManager;
            _roleValidationService = roleValidationService;
            _localizer = localizer;
            _logger = logger;
            _auditLogger = auditLogger;
        }

        // GET: Admission/Create
        [RestrictAdminAccess(RedirectController = "Admin", RedirectAction = "Index")]
        public async Task<IActionResult> Create()
        {
            // Check if user is admin and restrict access
            if (await _roleValidationService.IsAdminUserAsync(User))
            {
                _auditLogger.LogAdminRequestAttempt(User, "AccessAdmissionCreateForm", "GET /Admission/Create");
                
                ViewBag.IsAdmin = true;
                ViewBag.AdminMessage = _localizer["AdminCannotCreateRequests"];
                ViewBag.RedirectUrl = Url.Action("Index", "Admin");
                
                return View("AdminRestricted");
            }

            var user = await _userManager.GetUserAsync(User);
            
            var model = new ApplicationForm
            {
                StudentName = user?.FullName,
                Email = user?.Email,
                Phone = user?.PhoneNumber
            };

            return View(model);
        }

        // POST: Admission/Create
        [HttpPost]
        [ValidateAntiForgeryToken]
        [RestrictAdminAccess(RedirectController = "Admin", RedirectAction = "Index")]
        public async Task<IActionResult> Create(ApplicationForm model)
        {
            try
            {
                // Server-side validation to prevent admin submissions
                if (await _roleValidationService.IsAdminUserAsync(User))
                {
                    _auditLogger.LogAdminRequestAttempt(User, "SubmitAdmissionRequest", "POST /Admission/Create");
                    
                    // Return JSON response for AJAX requests
                    if (Request.Headers["X-Requested-With"] == "XMLHttpRequest")
                    {
                        return Json(new { 
                            success = false, 
                            message = _localizer["AdminCannotCreateRequests"],
                            isAdmin = true,
                            redirectUrl = Url.Action("Index", "Admin")
                        });
                    }
                    
                    // For regular form submissions, redirect to restricted view
                    TempData["ErrorMessage"] = _localizer["AdminCannotCreateRequests"];
                    return RedirectToAction("Create");
                }

                if (ModelState.IsValid)
                {
                    var user = await _userManager.GetUserAsync(User);
                    
                    model.UserId = user.Id;
                    model.CreatedAt = DateTime.UtcNow;
                    model.Status = "Pending";

                    _context.Applications.Add(model);
                    await _context.SaveChangesAsync();

                    _auditLogger.LogUserAction(User, "CreateAdmissionRequest", "ApplicationForm", model.Id.ToString());
                    TempData["SuccessMessage"] = "تم إرسال طلبك بنجاح! سيتم مراجعته قريباً.";
                    return RedirectToAction("Index", "Home");
                }

                TempData["ErrorMessage"] = "حدث خطأ في البيانات المدخلة. يرجى المحاولة مرة أخرى.";
                return View(model);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error creating admission request");
                TempData["ErrorMessage"] = "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة مرة أخرى لاحقاً.";
                return View(model);
            }
        }

        // GET: Admission/Success
        [AllowAnonymous]
        public IActionResult Success()
        {
            return View();
        }

        // GET: Admission/MyRequests
        [Authorize]
        public async Task<IActionResult> MyRequests()
        {
            var user = await _userManager.GetUserAsync(User);
            var requests = await _context.AdmissionRequests
                .Where(r => r.UserId == user.Id)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return View(requests);
        }

        // ADMIN ACTIONS

        // GET: Admission/AdminIndex
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminIndex(string status = "all")
        {
            var query = _context.AdmissionRequests
                .Include(r => r.User)
                .AsQueryable();

            if (status != "all")
            {
                query = query.Where(r => r.Status.ToLower() == status.ToLower());
            }

            var requests = await query.OrderByDescending(r => r.CreatedAt).ToListAsync();
            ViewBag.CurrentFilter = status;

            return View(requests);
        }

        // GET: Admission/AdminDetails/5
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminDetails(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var request = await _context.AdmissionRequests
                .Include(r => r.User)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null)
            {
                return NotFound();
            }

            return View(request);
        }

        // POST: Admission/UpdateStatus
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateStatus(int id, string status, string? notes)
        {
            var request = await _context.AdmissionRequests.FindAsync(id);
            
            if (request != null)
            {
                request.Status = status;
                request.ReviewedAt = DateTime.UtcNow;
                request.AdminNotes = notes;
                
                await _context.SaveChangesAsync();
            }

            return RedirectToAction(nameof(AdminDetails), new { id });
        }

        // POST: Admission/Delete
        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var request = await _context.AdmissionRequests.FindAsync(id);
            
            if (request != null)
            {
                _context.AdmissionRequests.Remove(request);
                await _context.SaveChangesAsync();
            }

            return RedirectToAction(nameof(AdminIndex));
        }

        // GET: Admission/AdminSendMessage/5
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminSendMessage(int? id)
        {
            if (id == null)
            {
                return NotFound();
            }

            var request = await _context.AdmissionRequests
                .Include(r => r.User)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (request == null)
            {
                return NotFound();
            }

            return View(request);
        }
    }
}
