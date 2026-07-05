using Microsoft.Extensions.Caching.Memory;

namespace StudyInEgyptMVC.Services
{
    public interface IGalleryMetricsService
    {
        Task RecordUploadMetricsAsync(string fileName, long fileSize, TimeSpan processingTime, bool wasCompressed);
        Task RecordDeleteMetricsAsync(int imageId, TimeSpan processingTime);
        Task<GalleryMetrics> GetMetricsAsync(DateTime? from = null, DateTime? to = null);
    }

    public class GalleryMetrics
    {
        public int TotalUploads { get; set; }
        public int TotalDeletes { get; set; }
        public long TotalBytesProcessed { get; set; }
        public TimeSpan AverageProcessingTime { get; set; }
        public int CompressionCount { get; set; }
        public double CompressionRatio { get; set; }
    }


}