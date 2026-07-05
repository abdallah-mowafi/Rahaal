namespace StudyInEgyptMVC.Services
{
    public class GalleryLoggingService : IGalleryLoggingService
    {
        private readonly ILogger<GalleryLoggingService> _logger;

        public GalleryLoggingService(ILogger<GalleryLoggingService> logger)
        {
            _logger = logger;
        }

        public void LogImageUpload(string fileName, long fileSize, string userId)
        {
            _logger.LogInformation("Image uploaded: {FileName} ({FileSize} bytes) by user {UserId}", 
                fileName, fileSize, userId);
        }

        public void LogImageDelete(int imageId, string userId)
        {
            _logger.LogInformation("Image deleted: ID {ImageId} by user {UserId}", imageId, userId);
        }

        public void LogImageUpdate(int imageId, string action, string userId)
        {
            _logger.LogInformation("Image updated: ID {ImageId}, Action: {Action} by user {UserId}", 
                imageId, action, userId);
        }

        public void LogUploadError(string fileName, string error, string userId)
        {
            _logger.LogError("Upload failed for {FileName} by user {UserId}: {Error}", 
                fileName, userId, error);
        }

        public void LogBulkOperation(string operation, int count, string userId)
        {
            _logger.LogInformation("Bulk operation: {Operation} on {Count} images by user {UserId}", 
                operation, count, userId);
        }
    }
}