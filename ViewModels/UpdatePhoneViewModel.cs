using System.ComponentModel.DataAnnotations;

namespace StudyInEgyptMVC.ViewModels
{
    public class UpdatePhoneViewModel
    {
        [Required(ErrorMessage = "رقم الهاتف مطلوب")]
        [Phone(ErrorMessage = "رقم هاتف غير صالح")]
        [Display(Name = "رقم الهاتف")]
        public string? PhoneNumber { get; set; }
    }
}
