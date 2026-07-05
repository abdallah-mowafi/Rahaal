using Microsoft.Extensions.Caching.Memory;

namespace StudyInEgyptMVC.Services
{
    public class GalleryMetricsService : IGalleryMetricsService
    {
        private readonly ILogger<GalleryMetricsService> _logger;
        private readonly IMemoryCache _cache;

        public GalleryMetricsService(ILogger<GalleryMetricsService> logger, IMemoryCache cache)
        {
            _logger = logger;
            _cache = cache;
        }

        public async Task RecordUploadMetricsAsync(string fileName, long fileSize, TimeSpan processingTime, bool wasCompressed)
        {
            _logger.LogInformation("Upload metrics - File: {FileName}, Size: {FileSize}B, ProcessingTime: {ProcessingTime}ms, Compressed: {WasCompressed}",
                fileName, fileSize, processingTime.TotalMilliseconds, wasCompressed);

            // Store metrics in cache for reporting
            var key = $"upload_metric_{DateTime.UtcNow:yyyyMMddHHmmss}_{Guid.NewGuid():N}";
            var metric = new { fileName, fileSize, processingTime, wasCompressed, timestamp = DateTime.UtcNow };
            
            _cache.Set(key, metric, TimeSpan.FromHours(24));
        }

        public async Task RecordDeleteMetricsAsync(int imageId, TimeSpan processingTime)
        {
            _logger.LogInformation("Delete metrics - ImageId: {ImageId}, ProcessingTime: {ProcessingTime}ms",
                imageId, processingTime.TotalMilliseconds);

            var key = $"delete_metric_{DateTime.UtcNow:yyyyMMddHHmmss}_{Guid.NewGuid():N}";
            var metric = new { imageId, processingTime, timestamp = DateTime.UtcNow };
            
            _cache.Set(key, metric, TimeSpan.FromHours(24));
        }

        public async Task<GalleryMetrics> GetMetricsAsync(DateTime? from = null, DateTime? to = null)
        {
            // In a real implementation, this would query a metrics database
            // For now, return basic metrics from cache
            return new GalleryMetrics
            {
                TotalUploads = 0,
                TotalDeletes = 0,
                TotalBytesProcessed = 0,
                AverageProcessingTime = TimeSpan.Zero,
                CompressionCount = 0,
                CompressionRatio = 0.0
            };
        }
    }
}