using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public interface IGalleryRepository
    {
        Task<GalleryImage> AddAsync(GalleryImage image);
        Task<GalleryImage?> GetByIdAsync(int id);
        Task<List<GalleryImage>> GetAllAsync(int skip = 0, int take = 50);
        Task<bool> DeleteAsync(int id);
        Task<int> GetNextSortOrderAsync();
        Task<int> GetCountAsync();
        Task UpdateSortOrdersAsync(Dictionary<int, int> imageIdToSortOrder);
        Task<bool> UpdateCaptionAsync(int id, string? caption);
        Task<bool> UpdateMultilingualCaptionsAsync(int id, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null);
        Task<List<GalleryImage>> GetByIdsAsync(IEnumerable<int> ids);
        Task<bool> ExistsAsync(int id);
        Task<int> BulkDeleteAsync(IEnumerable<int> ids);
        Task<GalleryImage> UpdateAsync(GalleryImage image);
        Task<List<GalleryImage>> GetPublicGalleryAsync(int maxImages = 50);
    }
}