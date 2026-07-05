namespace StudyInEgyptMVC.Services
{
    public static class ImageUploadConstants
    {
        public const int DefaultThumbnailSize = 300;
        public const int DefaultMaxWidth = 1920;
        public const int DefaultCompressionQuality = 85;
        public const long DefaultMaxFileSize = 50 * 1024 * 1024; // 50MB
        public const long DefaultCompressionThreshold = 5 * 1024 * 1024; // 5MB
        
        public static readonly string[] DefaultAllowedExtensions = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        
        public const int MaxFileNameLength = 255;
        public const int MaxCaptionLength = 200;
        
        // Error messages
        public const string FileNotSelectedError = "No file selected or file is empty";
        public const string FileSizeExceededError = "File size exceeds maximum limit";
        public const string InvalidFileTypeError = "File type is not allowed";
        public const string InvalidImageError = "File does not appear to be a valid image or may be corrupted";
        public const string SuspiciousContentError = "File contains suspicious content and cannot be uploaded";
        public const string InvalidFileNameError = "Invalid filename or filename too long";
    }
}