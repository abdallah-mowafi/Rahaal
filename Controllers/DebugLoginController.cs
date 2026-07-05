using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Controllers
{
    public class DebugLoginController : Controller
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;

        public DebugLoginController(
            UserManager<ApplicationUser> userManager,
            SignInManager<ApplicationUser> signInManager)
        {
            _userManager = userManager;
            _signInManager = signInManager;
        }

        public async Task<IActionResult> TestLogin(string email, string password)
        {
            var result = new System.Text.StringBuilder();
            
            result.AppendLine($"<h2>اختبار تسجيل الدخول</h2>");
            result.AppendLine($"<p><strong>البريد:</strong> {email}</p>");
            result.AppendLine($"<p><strong>كلمة المرور:</strong> {password}</p>");
            result.AppendLine($"<hr>");

            // 1. البحث عن المستخدم بالإيميل
            var user = await _userManager.FindByEmailAsync(email);
            if (user == null)
            {
                result.AppendLine($"<p style='color:red;'>❌ المستخدم غير موجود في قاعدة البيانات</p>");
                return Content(result.ToString(), "text/html");
            }

            result.AppendLine($"<p style='color:green;'>✅ المستخدم موجود</p>");
            result.AppendLine($"<ul>");
            result.AppendLine($"<li><strong>UserName:</strong> {user.UserName}</li>");
            result.AppendLine($"<li><strong>Email:</strong> {user.Email}</li>");
            result.AppendLine($"<li><strong>EmailConfirmed:</strong> {user.EmailConfirmed}</li>");
            result.AppendLine($"<li><strong>LockoutEnabled:</strong> {user.LockoutEnabled}</li>");
            result.AppendLine($"<li><strong>AccessFailedCount:</strong> {user.AccessFailedCount}</li>");
            result.AppendLine($"</ul>");

            // 2. التحقق من الباسورد
            var passwordCheck = await _userManager.CheckPasswordAsync(user, password);
            if (!passwordCheck)
            {
                result.AppendLine($"<p style='color:red;'>❌ كلمة المرور غير صحيحة</p>");
                result.AppendLine($"<p><em>جرب كلمات المرور الشائعة:</em></p>");
                result.AppendLine($"<ul>");
                
                var commonPasswords = new[] { "Test123!", "Admin123!", "Password123!", "123456", "password" };
                foreach (var pwd in commonPasswords)
                {
                    var check = await _userManager.CheckPasswordAsync(user, pwd);
                    if (check)
                    {
                        result.AppendLine($"<li style='color:green;'>✅ <strong>{pwd}</strong> - صحيحة!</li>");
                    }
                    else
                    {
                        result.AppendLine($"<li style='color:gray;'>❌ {pwd}</li>");
                    }
                }
                result.AppendLine($"</ul>");
                return Content(result.ToString(), "text/html");
            }

            result.AppendLine($"<p style='color:green;'>✅ كلمة المرور صحيحة</p>");

            // 3. محاولة تسجيل الدخول
            var signInResult = await _signInManager.PasswordSignInAsync(email, password, false, false);
            
            result.AppendLine($"<h3>نتيجة تسجيل الدخول:</h3>");
            result.AppendLine($"<ul>");
            result.AppendLine($"<li><strong>Succeeded:</strong> {signInResult.Succeeded}</li>");
            result.AppendLine($"<li><strong>IsLockedOut:</strong> {signInResult.IsLockedOut}</li>");
            result.AppendLine($"<li><strong>IsNotAllowed:</strong> {signInResult.IsNotAllowed}</li>");
            result.AppendLine($"<li><strong>RequiresTwoFactor:</strong> {signInResult.RequiresTwoFactor}</li>");
            result.AppendLine($"</ul>");

            if (signInResult.Succeeded)
            {
                result.AppendLine($"<p style='color:green; font-size:20px;'>🎉 تسجيل الدخول نجح!</p>");
            }
            else if (signInResult.IsNotAllowed)
            {
                result.AppendLine($"<p style='color:red;'>❌ تسجيل الدخول غير مسموح - قد يحتاج تأكيد البريد الإلكتروني</p>");
            }

            return Content(result.ToString(), "text/html");
        }
    }
}
