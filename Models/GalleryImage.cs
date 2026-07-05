using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace StudyInEgyptMVC.Models
{
    [Table("GalleryImages")]
    public class GalleryImage : IValidatableObject
    {
        public int Id { get; set; }
        
        [Required(ErrorMessage = "Image path is required")]
        [StringLength(500, MinimumLength = 1, ErrorMessage = "Image path must be between 1 and 500 characters")]
        public string ImagePath { get; set; } = string.Empty;
        
        [StringLength(500, ErrorMessage = "Thumbnail path cannot exceed 500 characters")]
        public string? ThumbnailPath { get; set; }
        
        [StringLength(200, ErrorMessage = "Caption cannot exceed 200 characters")]
        public string? Caption { get; set; }
        
        [StringLength(200, ErrorMessage = "Arabic caption cannot exceed 200 characters")]
        public string? CaptionAr { get; set; }
        
        [StringLength(200, ErrorMessage = "English caption cannot exceed 200 characters")]
        public string? CaptionEn { get; set; }
        
        [StringLength(200, ErrorMessage = "French caption cannot exceed 200 characters")]
        public string? CaptionFr { get; set; }
        
        [Range(0, long.MaxValue, ErrorMessage = "File size must be non-negative")]
        public long FileSize { get; set; }
        
        [Range(1, 10000, ErrorMessage = "Width must be between 1 and 10000 pixels")]
        public int Width { get; set; }
        
        [Range(1, 10000, ErrorMessage = "Height must be between 1 and 10000 pixels")]
        public int Height { get; set; }
        
        [Range(0, int.MaxValue, ErrorMessage = "Sort order must be non-negative")]
        public int SortOrder { get; set; }
        
        [Required]
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? UpdatedAt { get; set; }

        // Navigation properties for potential future relationships
        // public virtual ICollection<GalleryImageTag>? Tags { get; set; }

        /// <summary>
        /// Gets the localized caption based on the provided culture
        /// </summary>
        /// <param name="culture">Culture code (ar, en, fr)</param>
        /// <returns>Localized caption or fallback to default caption</returns>
        public string? GetLocalizedCaption(string? culture)
        {
            if (string.IsNullOrEmpty(culture))
                return GetBestAvailableCaption();

            var localizedCaption = culture.ToLowerInvariant() switch
            {
                "ar" => CaptionAr,
                "en" => CaptionEn,
                "fr" => CaptionFr,
                _ => null
            };

            // Return localized caption if available, otherwise fallback
            return !string.IsNullOrWhiteSpace(localizedCaption) 
                ? localizedCaption 
                : GetBestAvailableCaption();
        }

        /// <summary>
        /// Gets the best available caption from all language options
        /// </summary>
        /// <returns>First non-empty caption found, or null if none available</returns>
        private string? GetBestAvailableCaption()
        {
            return !string.IsNullOrWhiteSpace(Caption) ? Caption :
                   !string.IsNullOrWhiteSpace(CaptionEn) ? CaptionEn :
                   !string.IsNullOrWhiteSpace(CaptionAr) ? CaptionAr :
                   !string.IsNullOrWhiteSpace(CaptionFr) ? CaptionFr :
                   null;
        }

        /// <summary>
        /// Gets the file size in a human-readable format
        /// </summary>
        /// <returns>Formatted file size string</returns>
        public string GetFormattedFileSize()
        {
            if (FileSize == 0) return "0 B";
            
            string[] sizes = { "B", "KB", "MB", "GB", "TB" };
            double len = FileSize;
            int order = 0;
            
            while (len >= 1024 && order < sizes.Length - 1)
            {
                order++;
                len /= 1024;
            }
            
            return $"{len:0.##} {sizes[order]}";
        }

        /// <summary>
        /// Gets the aspect ratio of the image
        /// </summary>
        /// <returns>Width/Height ratio, defaults to 1.0 for invalid dimensions</returns>
        public double GetAspectRatio()
        {
            return Height == 0 ? 1.0 : (double)Width / Height;
        }

        /// <summary>
        /// Checks if the image is in landscape orientation
        /// </summary>
        /// <returns>True if width > height</returns>
        public bool IsLandscape => Width > Height;

        /// <summary>
        /// Checks if the image is in portrait orientation
        /// </summary>
        /// <returns>True if height > width</returns>
        public bool IsPortrait => Height > Width;

        /// <summary>
        /// Checks if the image is square
        /// </summary>
        /// <returns>True if width equals height</returns>
        public bool IsSquare => Width == Height;

        /// <summary>
        /// Gets a display-friendly creation date
        /// </summary>
        /// <returns>Formatted creation date</returns>
        public string GetFormattedCreatedDate()
        {
            return CreatedAt.ToString("MMM dd, yyyy");
        }

        /// <summary>
        /// Validates the model using custom business rules
        /// </summary>
        /// <param name="validationContext">Validation context</param>
        /// <returns>Collection of validation results</returns>
        public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
        {
            var results = new List<ValidationResult>();

            // Validate that at least one caption is provided (optional - can be empty)
            // Removed this validation as captions should be optional

            // Validate image dimensions are reasonable
            if (Width > 0 && Height > 0)
            {
                const int maxDimension = 10000;
                if (Width > maxDimension || Height > maxDimension)
                {
                    results.Add(new ValidationResult(
                        $"Image dimensions cannot exceed {maxDimension}x{maxDimension} pixels",
                        new[] { nameof(Width), nameof(Height) }));
                }

                var aspectRatio = GetAspectRatio();
                if (aspectRatio > 20 || aspectRatio < 0.05) // More reasonable limits
                {
                    results.Add(new ValidationResult(
                        "Image aspect ratio is extremely unusual. Please verify dimensions.",
                        new[] { nameof(Width), nameof(Height) }));
                }
            }

            // Validate UpdatedAt is not before CreatedAt
            if (UpdatedAt.HasValue && UpdatedAt < CreatedAt)
            {
                results.Add(new ValidationResult(
                    "Updated date cannot be before created date",
                    new[] { nameof(UpdatedAt) }));
            }

            // Validate file paths are not empty
            if (string.IsNullOrWhiteSpace(ImagePath))
            {
                results.Add(new ValidationResult(
                    "Image path is required",
                    new[] { nameof(ImagePath) }));
            }

            return results;
        }

        /// <summary>
        /// Updates the UpdatedAt timestamp
        /// </summary>
        public void MarkAsUpdated()
        {
            UpdatedAt = DateTime.UtcNow;
        }
    }
}
