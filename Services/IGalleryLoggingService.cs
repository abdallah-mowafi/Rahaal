namespace StudyInEgyptMVC.Services
{
    public interface IGalleryLoggingService
    {
        void LogImageUpload(string fileName, long fileSize, string userId);
        void LogImageDelete(int imageId, string userId);
        void LogImageUpdate(int imageId, string action, string userId);
        void LogUploadError(string fileName, string error, string userId);
        void LogBulkOperation(string operation, int count, string userId);
    }


}