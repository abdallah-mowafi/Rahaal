using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.ViewModels;
using StudyInEgyptMVC.Services;

namespace StudyInEgyptMVC.Controllers
{
    public class AccountController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly IEmailService _emailService;

        public AccountController(
            UserManager<ApplicationUser> userManager, 
            SignInManager<ApplicationUser> signInManager,
            IEmailService emailService)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _emailService = emailService;
        }

        [HttpGet]
        public IActionResult Register(string? userType = null)
        {
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Register.{culture}", new RegisterViewModel { UserType = userType });
        }

        [HttpPost]
        public async Task<IActionResult> Register(RegisterViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
                return View($"Register.{culture}", vm);
            }

            // دمج كود الدولة مع الرقم وتكوين رقم بصيغة E.164
            string digitsOnly(string? s) => string.IsNullOrWhiteSpace(s) ? string.Empty : new string(s.Where(char.IsDigit).ToArray());
            var national = digitsOnly(vm.Phone).TrimStart('0');
            var code = digitsOnly(vm.CountryCode);
            var e164 = string.IsNullOrEmpty(code) ? digitsOnly(vm.Phone) : $"+{code}{national}";

            var user = new ApplicationUser { 
                UserName = vm.Email, 
                Email = vm.Email, 
                FullName = vm.FullName, 
                UserType = vm.UserType,
                PhoneNumber = e164,
                SelectedPackage = vm.SelectedPackage
            };
            var result = await _userManager.CreateAsync(user, vm.Password);
            if (result.Succeeded)
            {
                // assign role based on userType
                if (user.UserType == "University")
                    await _userManager.AddToRoleAsync(user, "University");
                else if (user.UserType == "PostGraduate")
                    await _userManager.AddToRoleAsync(user, "PostGraduate");

                await _signInManager.SignInAsync(user, isPersistent: false);
                
                // Set Welcome Screen flags for new user
                TempData["ShowWelcome"] = true;
                TempData["IsFirstTime"] = true;
                
                // Redirect students to Home, not Dashboard
                return RedirectToAction("Index", "Home");
            }
            foreach (var e in result.Errors) ModelState.AddModelError("", e.Description);
            var culture2 = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Register.{culture2}", vm);
        }

        [HttpGet]
        public IActionResult Login(string returnUrl = null)
        {
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Login.{culture}", new LoginViewModel { ReturnUrl = returnUrl });
        }

        [HttpPost]
        public async Task<IActionResult> Login(LoginViewModel vm)
        {
            if (!ModelState.IsValid)
            {
                var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
                return View($"Login.{culture}", vm);
            }
            var result = await _signInManager.PasswordSignInAsync(vm.Email, vm.Password, vm.RememberMe, lockoutOnFailure: false);
            if (result.Succeeded)
            {
                var user = await _userManager.FindByEmailAsync(vm.Email);
                
                // Check if first login
                var isFirstTime = user?.LastLoginDate == null;
                if (user != null)
                {
                    user.LastLoginDate = DateTime.UtcNow;
                    await _userManager.UpdateAsync(user);
                }
                
                // Set Welcome Screen flags
                TempData["ShowWelcome"] = true;
                TempData["IsFirstTime"] = isFirstTime;
                
                if (user != null && user.UserType == "University") return RedirectToAction("Index", "Home");
                if (user != null && user.UserType == "Admin") return RedirectToAction("Index", "Admin");
                if (user != null && user.UserType == "PostGraduate") return RedirectToAction("Index", "Home");
                return RedirectToAction("Index", "Home");
            }
            ModelState.AddModelError("", "البريد الإلكتروني أو كلمة المرور غير صحيحة");
            var culture3 = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Login.{culture3}", vm);
        }

        [HttpGet]
        public IActionResult AdminLogin(string returnUrl = null)
        {
            ViewData["AdminLogin"] = true;
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            return View($"Login.{culture}", new LoginViewModel { ReturnUrl = returnUrl });
        }

        [HttpPost]
        public async Task<IActionResult> AdminLogin(LoginViewModel vm)
        {
            ViewData["AdminLogin"] = true;
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture.TwoLetterISOLanguageName;
            if (!ModelState.IsValid) return View($"Login.{culture}", vm);
            var result = await _signInManager.PasswordSignInAsync(vm.Email, vm.Password, vm.RememberMe, lockoutOnFailure: false);
            if (result.Succeeded)
            {
                var user = await _userManager.FindByEmailAsync(vm.Email);
                if (user != null && await _userManager.IsInRoleAsync(user, "Admin"))
                {
                    // Check if first login
                    var isFirstTime = user.LastLoginDate == null;
                    user.LastLoginDate = DateTime.UtcNow;
                    await _userManager.UpdateAsync(user);
                    
                    // Set Welcome Screen flags
                    TempData["ShowWelcome"] = true;
                    TempData["IsFirstTime"] = isFirstTime;
                    
                    return RedirectToAction("Index", "Admin");
                }
                await _signInManager.SignOutAsync();
                ModelState.AddModelError("", "حساب غير مخول كأدمن.");
                return View($"Login.{culture}", vm);
            }
            ModelState.AddModelError("", "محاولة تسجيل غير صالحة.");
            return View($"Login.{culture}", vm);
        }

        [HttpPost]
        public async Task<IActionResult> Logout()
        {
            await _signInManager.SignOutAsync();
            return RedirectToAction("Index", "Home");
        }

        // Update Phone Number for existing users
        [HttpGet]
        public async Task<IActionResult> UpdatePhone()
        {
            var user = await _userManager.GetUserAsync(User);
            if (user == null)
                return RedirectToAction("Login");

            var model = new UpdatePhoneViewModel
            {
                PhoneNumber = user.PhoneNumber
            };

            return View(model);
        }

        [HttpPost]
        public async Task<IActionResult> UpdatePhone(UpdatePhoneViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var user = await _userManager.GetUserAsync(User);
            if (user == null)
                return RedirectToAction("Login");

            user.PhoneNumber = model.PhoneNumber;
            var result = await _userManager.UpdateAsync(user);

            if (result.Succeeded)
            {
                TempData["Success"] = "تم تحديث رقم الهاتف بنجاح! يمكنك الآن استخدام خاصية نسيت كلمة المرور";
                return RedirectToAction("Index", "Home");
            }

            foreach (var error in result.Errors)
            {
                ModelState.AddModelError("", error.Description);
            }

            return View(model);
        }

        // Dictionary to store temporary verification codes
        private static Dictionary<string, (string Code, DateTime Expiry, string Phone)> _verificationCodes = new();

        // Generate secure random 6-digit code
        private string GenerateVerificationCode()
        {
            var random = new Random();
            return random.Next(100000, 999999).ToString();
        }

        // Helper method to normalize phone numbers for comparison
        private string NormalizePhoneNumber(string phone)
        {
            if (string.IsNullOrWhiteSpace(phone))
                return string.Empty;
            
            // Remove all non-digit characters (spaces, +, -, (, ), etc.)
            var digitsOnly = new string(phone.Where(char.IsDigit).ToArray());
            
            // Handle Egyptian phone formats
            // Remove country code variations: 20, 002, +20
            if (digitsOnly.StartsWith("002"))
                digitsOnly = digitsOnly.Substring(3);
            else if (digitsOnly.StartsWith("20"))
                digitsOnly = digitsOnly.Substring(2);
            
            // Remove leading zero if exists (common in Egyptian numbers)
            digitsOnly = digitsOnly.TrimStart('0');
            
            // Egyptian mobile numbers should be 10 digits (starting with 1)
            // Landlines are 8-9 digits
            // Return normalized number
            return digitsOnly;
        }

        [HttpGet]
        public IActionResult ForgotPassword()
        {
            return View();
        }

        [HttpPost]
        public async Task<IActionResult> ForgotPassword(ForgotPasswordViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var user = await _userManager.FindByEmailAsync(model.Email);
            
            if (user == null)
            {
                ModelState.AddModelError("", "البريد الإلكتروني غير مسجل في النظام");
                return View(model);
            }

            // Generate 6-digit random code
            var code = GenerateVerificationCode();
            var expiry = DateTime.UtcNow.AddMinutes(10);

            // Store code temporarily (in memory - for production use Redis or Database)
            _verificationCodes[model.Email] = (code, expiry, "");

            // Send code via Email (مجاني 100%)
            var sent = await _emailService.SendVerificationCodeAsync(model.Email, code);

            if (sent)
            {
                TempData["Success"] = $"تم إرسال كود التحقق على بريدك الإلكتروني: {model.Email}";
                TempData["Info"] = "تحقق من بريدك الإلكتروني (وصندوق الرسائل غير المرغوب فيها)";
                
                // للتطوير فقط - اعرض الكود في الصفحة
                #if DEBUG
                TempData["DevCode"] = $"🔓 وضع التطوير - الكود: {code}";
                #endif
            }
            else
            {
                TempData["Warning"] = "حدث خطأ في إرسال الكود. تحقق من الكود في console logs (وضع التطوير)";
                
                // للتطوير فقط - اعرض الكود حتى لو فشل الإرسال
                #if DEBUG
                TempData["DevCode"] = $"🔓 وضع التطوير - الكود: {code}";
                #endif
            }

            return RedirectToAction("VerifyCode", new { email = model.Email });
        }

        [HttpGet]
        public IActionResult VerifyCode(string email)
        {
            if (string.IsNullOrEmpty(email))
                return RedirectToAction("ForgotPassword");

            return View(new VerifyCodeViewModel { Email = email });
        }

        [HttpPost]
        public IActionResult VerifyCode(VerifyCodeViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            if (!_verificationCodes.ContainsKey(model.Email))
            {
                ModelState.AddModelError("", "انتهت صلاحية الكود. الرجاء المحاولة مرة أخرى");
                return View(model);
            }

            var (storedCode, expiry, phone) = _verificationCodes[model.Email];

            if (DateTime.UtcNow > expiry)
            {
                _verificationCodes.Remove(model.Email);
                ModelState.AddModelError("", "انتهت صلاحية الكود. الرجاء المحاولة مرة أخرى");
                return View(model);
            }

            if (storedCode != model.Code)
            {
                ModelState.AddModelError("", "الكود غير صحيح");
                return View(model);
            }

            return RedirectToAction("ResetPassword", new { email = model.Email, code = model.Code });
        }

        [HttpGet]
        public IActionResult ResetPassword(string email, string code)
        {
            if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(code))
                return RedirectToAction("ForgotPassword");

            return View(new ResetPasswordViewModel { Email = email, Code = code });
        }

        [HttpPost]
        public async Task<IActionResult> ResetPassword(ResetPasswordViewModel model)
        {
            if (!ModelState.IsValid)
                return View(model);

            var user = await _userManager.FindByEmailAsync(model.Email);
            if (user == null)
            {
                ModelState.AddModelError("", "حدث خطأ. الرجاء المحاولة مرة أخرى");
                return View(model);
            }

            // Verify code one more time
            if (!_verificationCodes.ContainsKey(model.Email) || _verificationCodes[model.Email].Code != model.Code)
            {
                ModelState.AddModelError("", "انتهت صلاحية الجلسة. الرجاء المحاولة مرة أخرى");
                return View(model);
            }

            // Reset password
            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var result = await _userManager.ResetPasswordAsync(user, token, model.NewPassword);

            if (result.Succeeded)
            {
                // Remove used code
                _verificationCodes.Remove(model.Email);

                TempData["Success"] = "تم تغيير كلمة المرور بنجاح";
                return RedirectToAction("Login");
            }

            foreach (var error in result.Errors)
            {
                ModelState.AddModelError("", error.Description);
            }

            return View(model);
        }
    }
}
