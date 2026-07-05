using System.Net.Http;
using System.Text;

namespace StudyInEgyptMVC.Services
{
    public class WhatsAppService : IWhatsAppService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;
        private readonly ILogger<WhatsAppService> _logger;

        public WhatsAppService(HttpClient httpClient, IConfiguration configuration, ILogger<WhatsAppService> logger)
        {
            _httpClient = httpClient;
            _configuration = configuration;
            _logger = logger;
        }

        public async Task<bool> SendVerificationCodeAsync(string phoneNumber, string code)
        {
            try
            {
                // ===== طريقة 1: استخدام Twilio (موصى بها - مدفوعة) =====
                // احصل على حساب من: https://www.twilio.com/
                // سعر الرسالة: حوالي $0.005 للرسالة الواحدة
                
                var accountSid = _configuration["Twilio:AccountSid"];
                var authToken = _configuration["Twilio:AuthToken"];
                var fromWhatsApp = _configuration["Twilio:WhatsAppNumber"]; // مثل: whatsapp:+14155238886

                if (string.IsNullOrEmpty(accountSid) || string.IsNullOrEmpty(authToken))
                {
                    _logger.LogWarning("Twilio credentials not configured. Code: {Code} for {Phone}", code, phoneNumber);
                    // في وضع التطوير، اطبع الكود في الـ logs
                    Console.WriteLine($"=== كود التحقق ===");
                    Console.WriteLine($"الهاتف: {phoneNumber}");
                    Console.WriteLine($"الكود: {code}");
                    Console.WriteLine($"==================");
                    return true; // نجاح وهمي للتطوير
                }

                // تجهيز رقم الهاتف بصيغة دولية
                var formattedPhone = FormatPhoneNumber(phoneNumber);
                
                // إرسال عبر Twilio
                var twilioUrl = $"https://api.twilio.com/2010-04-01/Accounts/{accountSid}/Messages.json";
                
                var credentials = Convert.ToBase64String(Encoding.ASCII.GetBytes($"{accountSid}:{authToken}"));
                _httpClient.DefaultRequestHeaders.Authorization = 
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Basic", credentials);

                var content = new FormUrlEncodedContent(new[]
                {
                    new KeyValuePair<string, string>("From", fromWhatsApp),
                    new KeyValuePair<string, string>("To", $"whatsapp:{formattedPhone}"),
                    new KeyValuePair<string, string>("Body", 
                        $"🔐 كود التحقق الخاص بك هو:\n\n{code}\n\nصالح لمدة 10 دقائق\n\nStudy In Egypt")
                });

                var response = await _httpClient.PostAsync(twilioUrl, content);
                
                if (response.IsSuccessStatusCode)
                {
                    _logger.LogInformation("WhatsApp verification code sent successfully to {Phone}", phoneNumber);
                    return true;
                }
                else
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Failed to send WhatsApp message. Status: {Status}, Error: {Error}", 
                        response.StatusCode, error);
                    return false;
                }
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error sending WhatsApp verification code to {Phone}", phoneNumber);
                
                // في حالة الخطأ، اطبع الكود في الـ logs للتطوير
                Console.WriteLine($"=== خطأ في الإرسال - كود التحقق ===");
                Console.WriteLine($"الهاتف: {phoneNumber}");
                Console.WriteLine($"الكود: {code}");
                Console.WriteLine($"الخطأ: {ex.Message}");
                Console.WriteLine($"====================================");
                
                return false;
            }
        }

        private string FormatPhoneNumber(string phone)
        {
            if (string.IsNullOrWhiteSpace(phone))
                return string.Empty;

            // إزالة كل الرموز والمسافات
            var digits = new string(phone.Where(char.IsDigit).ToArray());

            // إزالة 00 من البداية إذا وُجدت
            if (digits.StartsWith("00"))
                digits = digits.Substring(2);

            // إرجاع بصيغة E.164 (+<countrycode><number>) بافتراض أن الرقم المخزن يحتوي على كود الدولة
            return "+" + digits;
        }

        /* 
         * ===== طريقة 2: استخدام WATI.io (بديل آخر) =====
         * الموقع: https://www.wati.io/
         * مناسب للشركات الصغيرة
         * سعر: يبدأ من $49/شهر
         * 
         * ===== طريقة 3: استخدام Green API (رخيص) =====
         * الموقع: https://green-api.com/
         * سعر: حوالي $10-20/شهر
         * 
         * ===== طريقة 4: استخدام خدمة مصرية محلية =====
         * ابحث عن: "SMS Gateway Egypt" أو "WhatsApp Business API Egypt"
         * 
         * ===== للتطوير والاختبار =====
         * استخدم Console.WriteLine لطباعة الكود
         * أو استخدم Twilio sandbox مجاناً للاختبار
         */
    }
}
