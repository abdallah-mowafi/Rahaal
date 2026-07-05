namespace StudyInEgyptMVC.Services
{
    public interface IImageProcessor
    {
        Task<ProcessedImageResult> ProcessImageAsync(IFormFile file, ImageProcessingOptions options);
        Task<string> GenerateThumbnailAsync(string sourcePath, string thumbnailPath, int size = 300);
        Task<string> CompressImageAsync(string imagePath, int maxWidth = 1920, int quality = 85);
        (int Width, int Height) GetImageDimensions(string imagePath);
        bool IsValidImageFile(IFormFile file);
    }

    public class ProcessedImageResult
    {
        public bool Success { get; set; }
        public string? ProcessedPath { get; set; }
        public string? ThumbnailPath { get; set; }
        public int Width { get; set; }
        public int Height { get; set; }
        public long FileSize { get; set; }
        public string? Error { get; set; }
    }

    public class ImageProcessingOptions
    {
        public int MaxWidth { get; set; } = 1920;
        public int Quality { get; set; } = 85;
        public int ThumbnailSize { get; set; } = 300;
        public bool GenerateThumbnail { get; set; } = true;
        public bool CompressIfNeeded { get; set; } = true;
        public long CompressionThreshold { get; set; } = 5 * 1024 * 1024; // 5MB
    }
}