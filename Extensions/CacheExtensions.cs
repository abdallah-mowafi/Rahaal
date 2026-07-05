using StudyInEgyptMVC.Services;

namespace StudyInEgyptMVC.Extensions
{
    public static class CacheExtensions
    {
        public static async Task<T> GetOrSetAsync<T>(this ICacheStrategy cache, string key, Func<Task<T>> getItem, TimeSpan? expiration = null) where T : class
        {
            var cachedValue = await cache.GetAsync<T>(key);
            if (cachedValue != null)
            {
                return cachedValue;
            }

            var item = await getItem();
            await cache.SetAsync(key, item, expiration);
            return item;
        }
    }
}