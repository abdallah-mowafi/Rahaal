using Microsoft.Extensions.Caching.Memory;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public class GalleryCacheService : IGalleryCacheService
    {
        private readonly IMemoryCache _cache;
        private readonly ILogger<GalleryCacheService> _logger;
        private const int CacheExpirationMinutes = 30;
        private const string GalleryCacheKeyPrefix = "gallery_";
        private const string CountCacheKey = "gallery_count";

        public GalleryCacheService(IMemoryCache cache, ILogger<GalleryCacheService> logger)
        {
            _cache = cache;
            _logger = logger;
        }

        public async Task<List<GalleryImage>> GetCachedGalleryAsync(string cacheKey, Func<Task<List<GalleryImage>>> factory)
        {
            var fullKey = GalleryCacheKeyPrefix + cacheKey;
            
            if (_cache.TryGetValue(fullKey, out List<GalleryImage>? cachedImages) && cachedImages != null)
            {
                _logger.LogDebug("Gallery cache hit for key: {CacheKey}", fullKey);
                return cachedImages;
            }

            _logger.LogDebug("Gallery cache miss for key: {CacheKey}", fullKey);
            var images = await factory();
            
            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(CacheExpirationMinutes),
                SlidingExpiration = TimeSpan.FromMinutes(10),
                Priority = CacheItemPriority.Normal
            };

            _cache.Set(fullKey, images, cacheOptions);
            return images;
        }

        public async Task<int> GetCachedCountAsync(Func<Task<int>> factory)
        {
            if (_cache.TryGetValue(CountCacheKey, out int cachedCount))
            {
                return cachedCount;
            }

            var count = await factory();
            var cacheOptions = new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(CacheExpirationMinutes),
                Priority = CacheItemPriority.High
            };

            _cache.Set(CountCacheKey, count, cacheOptions);
            return count;
        }

        public void InvalidateGalleryCache()
        {
            _logger.LogInformation("Invalidating gallery cache");
            
            // Remove all gallery-related cache entries
            if (_cache is MemoryCache memoryCache)
            {
                var field = typeof(MemoryCache).GetField("_coherentState", 
                    System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
                
                if (field?.GetValue(memoryCache) is object coherentState)
                {
                    var entriesCollection = coherentState.GetType()
                        .GetProperty("EntriesCollection", System.Reflection.BindingFlags.NonPublic | System.Reflection.BindingFlags.Instance);
                    
                    if (entriesCollection?.GetValue(coherentState) is System.Collections.IDictionary entries)
                    {
                        var keysToRemove = new List<object>();
                        foreach (System.Collections.DictionaryEntry entry in entries)
                        {
                            if (entry.Key.ToString()?.StartsWith(GalleryCacheKeyPrefix) == true ||
                                entry.Key.ToString() == CountCacheKey)
                            {
                                keysToRemove.Add(entry.Key);
                            }
                        }

                        foreach (var key in keysToRemove)
                        {
                            _cache.Remove(key);
                        }
                    }
                }
            }
        }
    }
}