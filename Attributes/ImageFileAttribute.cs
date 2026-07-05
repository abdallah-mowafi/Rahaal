using System.ComponentModel.DataAnnotations;
using System.Runtime.Versioning;

namespace StudyInEgyptMVC.Attributes
{
    [SupportedOSPlatform("windows")]
    public class ImageFileAttribute : ValidationAttribute
    {
        private readonly string[] _allowedExtensions;
        private readonly long _maxFileSize;

        public ImageFileAttribute(long maxFileSize = 50 * 1024 * 1024) // 50MB default
        {
            _maxFileSize = maxFileSize;
            _allowedExtensions = new[] { ".jpg", ".jpeg", ".png", ".gif", ".webp" };
        }

        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            if (value is IFormFile file)
            {
                // Check file size
                if (file.Length > _maxFileSize)
                {
                    var maxSizeMB = _maxFileSize / (1024 * 1024);
                    return new ValidationResult($"File size cannot exceed {maxSizeMB}MB");
                }

                // Check file extension
                var extension = Path.GetExtension(file.FileName)?.ToLowerInvariant();
                if (string.IsNullOrEmpty(extension) || !_allowedExtensions.Contains(extension))
                {
                    return new ValidationResult($"Only image files are allowed: {string.Join(", ", _allowedExtensions)}");
                }

                // Check if it's actually an image
                try
                {
                    using var stream = file.OpenReadStream();
                    using var image = System.Drawing.Image.FromStream(stream);
                    if (image.Width <= 0 || image.Height <= 0)
                    {
                        return new ValidationResult("Invalid image file");
                    }
                }
                catch
                {
                    return new ValidationResult("File is not a valid image");
                }
            }

            return ValidationResult.Success;
        }
    }

    [SupportedOSPlatform("windows")]
    public class ImageFileCollectionAttribute : ValidationAttribute
    {
        private readonly int _maxFiles;
        private readonly long _maxFileSize;

        public ImageFileCollectionAttribute(int maxFiles = 10, long maxFileSize = 50 * 1024 * 1024)
        {
            _maxFiles = maxFiles;
            _maxFileSize = maxFileSize;
        }

        protected override ValidationResult? IsValid(object? value, ValidationContext validationContext)
        {
            if (value is IFormFileCollection files)
            {
                if (files.Count > _maxFiles)
                {
                    return new ValidationResult($"Cannot upload more than {_maxFiles} files at once");
                }

                var imageFileAttribute = new ImageFileAttribute(_maxFileSize);
                foreach (var file in files)
                {
                    var result = imageFileAttribute.GetValidationResult(file, validationContext);
                    if (result != ValidationResult.Success)
                    {
                        return new ValidationResult($"File '{file.FileName}': {result?.ErrorMessage}");
                    }
                }
            }

            return ValidationResult.Success;
        }
    }
}