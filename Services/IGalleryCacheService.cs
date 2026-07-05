using Microsoft.Extensions.Caching.Memory;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public interface IGalleryCacheService
    {
        Task<List<GalleryImage>> GetCachedGalleryAsync(string cacheKey, Func<Task<List<GalleryImage>>> factory);
        void InvalidateGalleryCache();
        Task<int> GetCachedCountAsync(Func<Task<int>> factory);
    }


}