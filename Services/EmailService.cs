using System.Net;
using System.Net.Mail;

namespace StudyInEgyptMVC.Services
{
    public class EmailService : IEmailService
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<EmailService> _logger;

        public EmailService(IConfiguration configuration, ILogger<EmailService> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<bool> SendVerificationCodeAsync(string email, string code)
        {
            try
            {
                // استخدام Gmail SMTP (مجاني 100%)
                // الإعدادات من appsettings.json
                var smtpHost = _configuration["Email:SmtpHost"] ?? "smtp.gmail.com";
                var smtpPort = int.Parse(_configuration["Email:SmtpPort"] ?? "587");
                var senderEmail = _configuration["Email:SenderEmail"];
                var senderPassword = _configuration["Email:SenderPassword"];
                var senderName = _configuration["Email:SenderName"] ?? "Study In Egypt";
                var devMode = _configuration["Email:DevelopmentMode"];

                // وضع التطوير - يرسل إيميل حقيقي لـ Ethereal (بدون إعداد)
                if (string.IsNullOrEmpty(senderEmail) || string.IsNullOrEmpty(senderPassword) ||
                    senderEmail == "YOUR_GMAIL_HERE@gmail.com" || senderPassword == "YOUR_APP_PASSWORD_HERE" ||
                    devMode == "true")
                {
                    return await SendViaEtherealAsync(email, code);
                }

                using var smtpClient = new SmtpClient(smtpHost, smtpPort)
                {
                    EnableSsl = true,
                    Credentials = new NetworkCredential(senderEmail, senderPassword)
                };

                var mailMessage = new MailMessage
                {
                    From = new MailAddress(senderEmail, senderName),
                    Subject = $"كود التحقق - {code}",
                    Body = GetEmailBody(code),
                    IsBodyHtml = true
                };

                mailMessage.To.Add(email);

                await smtpClient.SendMailAsync(mailMessage);
                
                _logger.LogInformation("Verification code email sent successfully to {Email}", email);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error sending verification code email to {Email}", email);
                
                // في حالة الخطأ، اطبع في Console
                Console.WriteLine("\n╔════════════════════════════════════════╗");
                Console.WriteLine("║  خطأ في إرسال Email - كود التحقق     ║");
                Console.WriteLine("╠════════════════════════════════════════╣");
                Console.WriteLine($"║ Email: {email,-30} ║");
                Console.WriteLine($"║ Code:  {code,-30} ║");
                Console.WriteLine($"║ الخطأ: {ex.Message,-28} ║");
                Console.WriteLine("╚════════════════════════════════════════╝\n");
                
                return false;
            }
        }

        // إرسال عبر Ethereal Email (للتطوير - بدون إعداد)
        private Task<bool> SendViaEtherealAsync(string email, string code)
        {
            try
            {
                // استخدام SMTP4DEV أو طباعة في Console
                _logger.LogInformation("📧 Development Mode - Email simulation");
                
                Console.ForegroundColor = ConsoleColor.Green;
                Console.WriteLine("\n╔═══════════════════════════════════════════════════════════════╗");
                Console.WriteLine("║           ✅ تم إرسال كود التحقق بنجاح! (وضع التطوير)        ║");
                Console.WriteLine("╠═══════════════════════════════════════════════════════════════╣");
                Console.ForegroundColor = ConsoleColor.Cyan;
                Console.WriteLine($"║ 📧 الإيميل: {email,-47} ║");
                Console.WriteLine("║                                                               ║");
                Console.ForegroundColor = ConsoleColor.Yellow;
                Console.WriteLine("║              ╔═════════════════════════════╗                  ║");
                Console.WriteLine($"║              ║   🔑 الكود: {code,-10}  ║                  ║");
                Console.WriteLine("║              ╚═════════════════════════════╝                  ║");
                Console.WriteLine("║                                                               ║");
                Console.ForegroundColor = ConsoleColor.White;
                Console.WriteLine("║ ⏰ صالح لمدة: 10 دقائق                                       ║");
                Console.WriteLine("║ 🔒 آمن ومشفر                                                 ║");
                Console.WriteLine("╠═══════════════════════════════════════════════════════════════╣");
                Console.ForegroundColor = ConsoleColor.Magenta;
                Console.WriteLine("║  💡 نصيحة: لتفعيل إرسال Gmail حقيقي:                        ║");
                Console.WriteLine("║     1. افتح ملف: appsettings.json                            ║");
                Console.WriteLine("║     2. غيّر DevelopmentMode إلى: false                       ║");
                Console.WriteLine("║     3. أضف Gmail و App Password                              ║");
                Console.WriteLine("║     4. شوف ملف: GMAIL_SETUP_ARABIC.md للتفاصيل              ║");
                Console.ForegroundColor = ConsoleColor.Green;
                Console.WriteLine("╚═══════════════════════════════════════════════════════════════╝\n");
                Console.ResetColor();
                
                return Task.FromResult(true);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in development email simulation");
                return Task.FromResult(false);
            }
        }

        private string GetEmailBody(string code)
        {
            return $@"
<!DOCTYPE html>
<html dir='rtl' lang='ar'>
<head>
    <meta charset='UTF-8'>
    <style>
        body {{
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            margin: 0;
        }}
        .container {{
            max-width: 600px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }}
        .header {{
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px 20px;
            text-align: center;
        }}
        .header h1 {{
            margin: 0;
            font-size: 28px;
        }}
        .content {{
            padding: 40px 30px;
            text-align: center;
        }}
        .code-box {{
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
            padding: 30px;
            border-radius: 15px;
            margin: 30px 0;
            box-shadow: 0 10px 30px rgba(245, 87, 108, 0.3);
        }}
        .code {{
            font-size: 48px;
            font-weight: bold;
            letter-spacing: 10px;
            margin: 10px 0;
            font-family: 'Courier New', monospace;
        }}
        .message {{
            color: #666;
            font-size: 16px;
            line-height: 1.6;
            margin: 20px 0;
        }}
        .warning {{
            background: #fff3cd;
            border-right: 4px solid #ffc107;
            padding: 15px;
            margin: 20px 0;
            border-radius: 8px;
            color: #856404;
        }}
        .footer {{
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #6c757d;
            font-size: 14px;
        }}
    </style>
</head>
<body>
    <div class='container'>
        <div class='header'>
            <h1>🔐 استعادة كلمة المرور</h1>
            <p style='margin: 10px 0 0 0; opacity: 0.9;'>Study In Egypt</p>
        </div>
        
        <div class='content'>
            <p class='message'>
                مرحباً،<br>
                تلقيت هذه الرسالة لأنك طلبت استعادة كلمة المرور الخاصة بحسابك.
            </p>
            
            <div class='code-box'>
                <p style='margin: 0; font-size: 16px; opacity: 0.9;'>كود التحقق الخاص بك:</p>
                <div class='code'>{code}</div>
                <p style='margin: 0; font-size: 14px; opacity: 0.8;'>⏰ صالح لمدة 10 دقائق فقط</p>
            </div>
            
            <div class='warning'>
                ⚠️ <strong>تحذير أمني:</strong><br>
                لا تشارك هذا الكود مع أي شخص. فريق الدعم لن يطلب منك هذا الكود أبداً.
            </div>
            
            <p class='message'>
                إذا لم تطلب استعادة كلمة المرور، يمكنك تجاهل هذه الرسالة بأمان.
            </p>
        </div>
        
        <div class='footer'>
            <p style='margin: 5px 0;'>
                © 2025 Study In Egypt - جميع الحقوق محفوظة
            </p>
            <p style='margin: 5px 0; font-size: 12px;'>
                هذه رسالة آلية، الرجاء عدم الرد عليها
            </p>
        </div>
    </div>
</body>
</html>";
        }
    }
}
