using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public interface IGalleryService
    {
        Task<Result<List<GalleryImage>>> GetGalleryImagesAsync(int skip = 0, int take = 50);
        Task<Result<GalleryImage>> GetImageByIdAsync(int id);
        Task<Result<int>> GetTotalImageCountAsync();
        Task<Result<List<GalleryImage>>> GetPublicGalleryAsync(string? culture = null);
        Task<Result<GalleryImage>> UploadImageAsync(IFormFile file, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null);
        Task<Result> DeleteImageAsync(int id);
        Task<Result> UpdateImageCaptionsAsync(int id, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null);
        Task<Result> UpdateImageOrderAsync(Dictionary<int, int> imageIdToSortOrder);
        Task<Result<int>> BulkDeleteImagesAsync(IEnumerable<int> imageIds);
    }
}