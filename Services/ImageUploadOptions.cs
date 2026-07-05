using System.ComponentModel.DataAnnotations;
using Microsoft.Extensions.Options;

namespace StudyInEgyptMVC.Services
{
    public class ImageUploadOptions : IValidateOptions<ImageUploadOptions>
    {
        public const string SectionName = "ImageUpload";
        
        [Range(1024 * 1024, 100 * 1024 * 1024, ErrorMessage = "MaxFileSize must be between 1MB and 100MB")]
        public long MaxFileSize { get; set; } = 50 * 1024 * 1024; // 50MB
        
        [Range(1024 * 1024, 50 * 1024 * 1024, ErrorMessage = "CompressionThreshold must be between 1MB and 50MB")]
        public long CompressionThreshold { get; set; } = 5 * 1024 * 1024; // 5MB
        
        public string[] AllowedExtensions { get; set; } = { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        
        [Range(100, 1000, ErrorMessage = "ThumbnailSize must be between 100 and 1000 pixels")]
        public int ThumbnailSize { get; set; } = 300;
        
        [Range(800, 4000, ErrorMessage = "MaxImageWidth must be between 800 and 4000 pixels")]
        public int MaxImageWidth { get; set; } = 1920;
        
        [Range(50, 100, ErrorMessage = "CompressionQuality must be between 50 and 100")]
        public int CompressionQuality { get; set; } = 85;
        
        [Required(ErrorMessage = "UploadPath is required")]
        public string UploadPath { get; set; } = "images/gallery";

        public ValidateOptionsResult Validate(string? name, ImageUploadOptions options)
        {
            var errors = new List<string>();

            // Custom validation logic
            if (options.CompressionThreshold >= options.MaxFileSize)
                errors.Add("CompressionThreshold must be less than MaxFileSize");
            
            if (options.AllowedExtensions == null || options.AllowedExtensions.Length == 0)
                errors.Add("AllowedExtensions cannot be empty");
            
            if (string.IsNullOrWhiteSpace(options.UploadPath))
                errors.Add("UploadPath cannot be empty");

            // Validate allowed extensions format
            if (options.AllowedExtensions?.Any(ext => !ext.StartsWith('.')) == true)
                errors.Add("AllowedExtensions must start with a dot (e.g., '.jpg')");

            // Validate path format
            if (!string.IsNullOrEmpty(options.UploadPath) && Path.IsPathRooted(options.UploadPath))
                errors.Add("UploadPath should be a relative path");

            return errors.Any() 
                ? ValidateOptionsResult.Fail(errors)
                : ValidateOptionsResult.Success;
        }

        /// <summary>
        /// Legacy validation method for backward compatibility
        /// </summary>
        public void Validate()
        {
            var result = Validate(null, this);
            if (result.Failed)
            {
                throw new InvalidOperationException($"ImageUploadOptions validation failed: {string.Join(", ", result.Failures)}");
            }
        }

        /// <summary>
        /// Gets the maximum file size in a human-readable format
        /// </summary>
        public string GetMaxFileSizeFormatted()
        {
            return FormatBytes(MaxFileSize);
        }

        /// <summary>
        /// Gets the compression threshold in a human-readable format
        /// </summary>
        public string GetCompressionThresholdFormatted()
        {
            return FormatBytes(CompressionThreshold);
        }

        private static string FormatBytes(long bytes)
        {
            string[] sizes = { "B", "KB", "MB", "GB" };
            double len = bytes;
            int order = 0;
            
            while (len >= 1024 && order < sizes.Length - 1)
            {
                order++;
                len /= 1024;
            }
            
            return $"{len:0.##} {sizes[order]}";
        }
    }
}