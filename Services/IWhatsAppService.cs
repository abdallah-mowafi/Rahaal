namespace StudyInEgyptMVC.Services
{
    public interface IWhatsAppService
    {
        Task<bool> SendVerificationCodeAsync(string phoneNumber, string code);
    }
}
