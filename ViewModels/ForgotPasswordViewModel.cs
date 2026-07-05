using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.ViewModels
{
    public class ForgotPasswordViewModel
    {
        [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
        [EmailAddress(ErrorMessage = "بريد إلكتروني غير صالح")]
        public string? Email { get; set; }
    }

    public class VerifyCodeViewModel
    {
        [Required]
        public string? Email { get; set; }

        [Required(ErrorMessage = "الكود مطلوب")]
        [StringLength(6, MinimumLength = 6, ErrorMessage = "الكود يجب أن يكون 6 أرقام")]
        public string? Code { get; set; }
    }

    public class ResetPasswordViewModel
    {
        [Required]
        public string? Email { get; set; }

        [Required]
        public string? Code { get; set; }

        [Required(ErrorMessage = "كلمة المرور الجديدة مطلوبة")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "كلمة المرور يجب أن تكون على الأقل 6 أحرف")]
        [DataType(DataType.Password)]
        public string? NewPassword { get; set; }

        [Required(ErrorMessage = "تأكيد كلمة المرور مطلوب")]
        [Compare("NewPassword", ErrorMessage = "كلمة المرور وتأكيدها غير متطابقين")]
        [DataType(DataType.Password)]
        public string? ConfirmPassword { get; set; }
    }
}
