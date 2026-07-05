using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.ViewModels
{
    public class RegisterViewModel
    {
        [Required(ErrorMessage = "الاسم الكامل مطلوب")]
        [StringLength(100, MinimumLength = 3, ErrorMessage = "الاسم يجب أن يكون بين 3 و 100 حرف")]
        [Display(Name = "الاسم الكامل")]
        public string? FullName { get; set; }
        
        [Required(ErrorMessage = "البريد الإلكتروني مطلوب")]
        [EmailAddress(ErrorMessage = "بريد إلكتروني غير صالح")]
        [Display(Name = "البريد الإلكتروني")]
        public string? Email { get; set; }
        
        [Required(ErrorMessage = "كلمة المرور مطلوبة")]
        [StringLength(100, MinimumLength = 6, ErrorMessage = "كلمة المرور يجب أن تكون على الأقل 6 أحرف")]
        [DataType(DataType.Password)]
        [Display(Name = "كلمة المرور")]
        public string? Password { get; set; }
        
        [Required(ErrorMessage = "تأكيد كلمة المرور مطلوب")]
        [DataType(DataType.Password)]
        [Compare("Password", ErrorMessage = "كلمة المرور وتأكيدها غير متطابقين")]
        [Display(Name = "تأكيد كلمة المرور")]
        public string? ConfirmPassword { get; set; }
        
        [Required(ErrorMessage = "كود الدولة مطلوب")]
        [Display(Name = "كود الدولة")]
        public string? CountryCode { get; set; } // مثال: 966 للسعودية
        
        [Required(ErrorMessage = "رقم الهاتف مطلوب")]
        [Phone(ErrorMessage = "رقم هاتف غير صالح")]
        [StringLength(20, MinimumLength = 6, ErrorMessage = "رقم هاتف غير صالح")]
        [Display(Name = "رقم الهاتف")]
        public string? Phone { get; set; }
        
        [Required(ErrorMessage = "نوع المستخدم مطلوب")]
        [Display(Name = "نوع المستخدم")]
        public string? UserType { get; set; } // "University" or "PostGraduate"
        
        [Display(Name = "الباقة")]
        public string? SelectedPackage { get; set; } // "Rahaal Basic", "Rahaal Pro", "Rahaal Premium"
    }
}
