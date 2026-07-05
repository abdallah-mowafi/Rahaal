using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public interface IImageUploadService
    {
        Task<UploadResult> UploadImageAsync(IFormFile file, string? caption = null);
        Task<UploadResult> UploadMultipleImagesAsync(IFormFileCollection files);
        Task<bool> DeleteImageAsync(int imageId);
        Task<string> GenerateThumbnailAsync(string imagePath);
        Task<string> CompressImageAsync(string imagePath, int maxWidth = 1920, int quality = 85);
    }

    public class UploadResult
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public GalleryImage? Image { get; set; }
        public List<string> Errors { get; set; } = new();

        public static UploadResult CreateSuccess(string message, GalleryImage? image = null)
        {
            return new UploadResult
            {
                Success = true,
                Message = message,
                Image = image
            };
        }

        public static UploadResult CreateFailure(string message, IEnumerable<string> errors)
        {
            return new UploadResult
            {
                Success = false,
                Message = message,
                Errors = errors.ToList()
            };
        }

        public static UploadResult CreateFailure(string message, string error)
        {
            return CreateFailure(message, new[] { error });
        }
    }
}