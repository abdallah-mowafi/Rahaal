namespace StudyInEgyptMVC.Services
{
    public class GalleryServiceOptions
    {
        public const string SectionName = "GalleryService";

        /// <summary>
        /// Maximum number of images to return in a single request
        /// </summary>
        public int MaxTakeLimit { get; set; } = 1000;

        /// <summary>
        /// Default number of images for public gallery display
        /// </summary>
        public int DefaultPublicGallerySize { get; set; } = 100;

        /// <summary>
        /// Maximum number of images for public gallery display
        /// </summary>
        public int PublicGalleryMaxImages { get; set; } = 50;

        /// <summary>
        /// Cache expiration time in minutes for admin operations
        /// </summary>
        public int CacheExpirationMinutes { get; set; } = 30;

        /// <summary>
        /// Cache expiration time in minutes for public gallery
        /// </summary>
        public int PublicCacheExpirationMinutes { get; set; } = 60;

        /// <summary>
        /// Enable detailed logging for gallery operations
        /// </summary>
        public bool EnableDetailedLogging { get; set; } = false;

        /// <summary>
        /// Maximum number of images to process in bulk operations
        /// </summary>
        public int MaxBulkOperationSize { get; set; } = 100;

        /// <summary>
        /// Enable performance monitoring for gallery operations
        /// </summary>
        public bool EnablePerformanceMonitoring { get; set; } = true;

        /// <summary>
        /// Timeout in seconds for image processing operations
        /// </summary>
        public int ImageProcessingTimeoutSeconds { get; set; } = 300;
    }
}