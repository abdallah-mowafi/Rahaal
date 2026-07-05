using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;
using System.Drawing;
using System.Drawing.Imaging;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

namespace StudyInEgyptMVC.Services
{
    public class ImageUploadService : IImageUploadService
    {
        private readonly IGalleryRepository _galleryRepository;
        private readonly IGalleryCacheService _cacheService;
        private readonly IGalleryLoggingService _loggingService;
        private readonly IWebHostEnvironment _environment;
        private readonly ILogger<ImageUploadService> _logger;
        private readonly ImageUploadOptions _options;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly IPerformanceMonitor _performanceMonitor;
        private readonly IImageProcessor _imageProcessor;

        public ImageUploadService(
            IGalleryRepository galleryRepository,
            IGalleryCacheService cacheService,
            IGalleryLoggingService loggingService,
            IWebHostEnvironment environment, 
            ILogger<ImageUploadService> logger,
            IOptions<ImageUploadOptions> options,
            IHttpContextAccessor httpContextAccessor,
            IPerformanceMonitor performanceMonitor,
            IImageProcessor imageProcessor)
        {
            _galleryRepository = galleryRepository;
            _cacheService = cacheService;
            _loggingService = loggingService;
            _environment = environment;
            _logger = logger;
            _options = options.Value;
            _httpContextAccessor = httpContextAccessor;
            _performanceMonitor = performanceMonitor;
            _imageProcessor = imageProcessor;
        }

        private string GetCurrentUserId()
        {
            return _httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "System";
        }

        public async Task<UploadResult> UploadImageAsync(IFormFile file, string? caption = null)
        {
            using var operation = _performanceMonitor.StartOperation("ImageUpload");
            
            try
            {
                var validation = ValidateFile(file);
                if (!validation.IsValid)
                {
                    return UploadResult.CreateFailure("File validation failed", validation.Errors);
                }

                var processedFile = await ProcessImageFileAsync(file);
                var galleryImage = await SaveImageToDatabase(processedFile, caption, file.Length);

                await LogSuccessfulUpload(processedFile.FileName, file.Length);
                
                // Record performance metrics
                _performanceMonitor.RecordMetric("UploadedFileSize", file.Length, "bytes");
                
                return UploadResult.CreateSuccess("Image uploaded successfully", galleryImage);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error uploading image: {FileName}", file.FileName);
                return UploadResult.CreateFailure("An error occurred while uploading the image", new[] { ex.Message });
            }
        }

        private async Task LogSuccessfulUpload(string fileName, long fileSize)
        {
            var userId = GetCurrentUserId();
            _logger.LogInformation("Image uploaded successfully: {FileName} by user {UserId}", fileName, userId);
            _loggingService.LogImageUpload(fileName, fileSize, userId);
            _cacheService.InvalidateGalleryCache();
        }

        private async Task<ProcessedFileInfo> ProcessImageFileAsync(IFormFile file)
        {
            using var operation = _performanceMonitor.StartOperation("ImageProcessing");
            
            // Create directories and generate paths
            var paths = GenerateFilePaths();
            EnsureDirectoriesExist(paths.UploadPath, paths.ThumbnailPath);

            // Generate unique filename
            var fileName = GenerateUniqueFileName(file.FileName);
            var fullImagePath = Path.Combine(paths.UploadPath, fileName);
            var thumbnailFileName = "thumb_" + fileName;
            var fullThumbnailPath = Path.Combine(paths.ThumbnailPath, thumbnailFileName);

            // Save original file
            await SaveFileAsync(file, fullImagePath);

            // Get image dimensions
            var (width, height) = _imageProcessor.GetImageDimensions(fullImagePath);

            // Compress if needed
            var wasCompressed = false;
            if (file.Length > _options.CompressionThreshold)
            {
                await _imageProcessor.CompressImageAsync(fullImagePath, _options.MaxImageWidth, _options.CompressionQuality);
                wasCompressed = true;
            }

            // Generate thumbnail
            await _imageProcessor.GenerateThumbnailAsync(fullImagePath, fullThumbnailPath, _options.ThumbnailSize);
            
            // Record metrics
            _performanceMonitor.RecordMetric("ImageWidth", width, "pixels");
            _performanceMonitor.RecordMetric("ImageHeight", height, "pixels");
            _performanceMonitor.RecordMetric("CompressionApplied", wasCompressed ? 1 : 0, "boolean");

            return new ProcessedFileInfo
            {
                FileName = fileName,
                ThumbnailFileName = thumbnailFileName,
                FullImagePath = fullImagePath,
                FullThumbnailPath = fullThumbnailPath,
                RelativeImagePath = $"/images/gallery/full/{DateTime.Now.Year}/{DateTime.Now.Month:00}/{fileName}",
                RelativeThumbnailPath = $"/images/gallery/thumbnails/{DateTime.Now.Year}/{DateTime.Now.Month:00}/{thumbnailFileName}",
                Width = width,
                Height = height
            };
        }

        private async Task<GalleryImage> SaveImageToDatabase(ProcessedFileInfo processedFile, string? caption, long fileSize)
        {
            var sortOrder = await _galleryRepository.GetNextSortOrderAsync();

            var galleryImage = new GalleryImage
            {
                ImagePath = processedFile.RelativeImagePath,
                ThumbnailPath = processedFile.RelativeThumbnailPath,
                Caption = caption,
                FileSize = fileSize,
                Width = processedFile.Width,
                Height = processedFile.Height,
                SortOrder = sortOrder,
                CreatedAt = DateTime.UtcNow
            };

            var savedImage = await _galleryRepository.AddAsync(galleryImage);
            return savedImage;
        }

        private (string UploadPath, string ThumbnailPath) GenerateFilePaths()
        {
            var year = DateTime.Now.Year.ToString();
            var month = DateTime.Now.Month.ToString("00");
            
            var uploadPath = Path.Combine(_environment.WebRootPath, "images", "gallery", "full", year, month);
            var thumbnailPath = Path.Combine(_environment.WebRootPath, "images", "gallery", "thumbnails", year, month);
            
            return (uploadPath, thumbnailPath);
        }

        private static void EnsureDirectoriesExist(params string[] paths)
        {
            foreach (var path in paths)
            {
                Directory.CreateDirectory(path);
            }
        }

        private static string GenerateUniqueFileName(string originalFileName)
        {
            return Guid.NewGuid().ToString() + Path.GetExtension(originalFileName).ToLower();
        }

        private static async Task SaveFileAsync(IFormFile file, string filePath)
        {
            using var stream = new FileStream(filePath, FileMode.Create);
            await file.CopyToAsync(stream);
        }

        public async Task<UploadResult> UploadMultipleImagesAsync(IFormFileCollection files)
        {
            var result = new UploadResult();
            var uploadedImages = new List<GalleryImage>();
            var errors = new List<string>();

            foreach (var file in files)
            {
                var singleResult = await UploadImageAsync(file);
                if (singleResult.Success && singleResult.Image != null)
                {
                    uploadedImages.Add(singleResult.Image);
                }
                else
                {
                    errors.AddRange(singleResult.Errors);
                }
            }

            result.Success = uploadedImages.Count > 0;
            result.Message = $"Uploaded {uploadedImages.Count} of {files.Count} images";
            result.Errors = errors;

            return result;
        }

        public async Task<bool> DeleteImageAsync(int imageId)
        {
            try
            {
                var image = await _galleryRepository.GetByIdAsync(imageId);
                if (image == null) return false;

                // Delete physical files first
                DeletePhysicalFiles(image);

                // Delete from database
                var success = await _galleryRepository.DeleteAsync(imageId);
                
                if (success)
                {
                    var userId = GetCurrentUserId();
                    _logger.LogInformation("Image deleted successfully: {ImageId} by user {UserId}", imageId, userId);
                    _loggingService.LogImageDelete(imageId, userId);
                    _cacheService.InvalidateGalleryCache();
                }

                return success;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error deleting image: {ImageId}", imageId);
                return false;
            }
        }

        private void DeletePhysicalFiles(GalleryImage image)
        {
            try
            {
                var fullImagePath = Path.Combine(_environment.WebRootPath, image.ImagePath.TrimStart('/'));
                var thumbnailPath = Path.Combine(_environment.WebRootPath, image.ThumbnailPath?.TrimStart('/') ?? "");

                if (File.Exists(fullImagePath))
                    File.Delete(fullImagePath);

                if (!string.IsNullOrEmpty(image.ThumbnailPath) && File.Exists(thumbnailPath))
                    File.Delete(thumbnailPath);
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to delete physical files for image: {ImagePath}", image.ImagePath);
            }
        }

        public async Task<string> GenerateThumbnailAsync(string imagePath)
        {
            var thumbnailPath = imagePath.Replace("/full/", "/thumbnails/").Replace(Path.GetFileName(imagePath), "thumb_" + Path.GetFileName(imagePath));
            var fullThumbnailPath = Path.Combine(_environment.WebRootPath, thumbnailPath.TrimStart('/'));
            
            await _imageProcessor.GenerateThumbnailAsync(Path.Combine(_environment.WebRootPath, imagePath.TrimStart('/')), fullThumbnailPath, _options.ThumbnailSize);
            
            return thumbnailPath;
        }

        public async Task<string> CompressImageAsync(string imagePath, int maxWidth = 1920, int quality = 85)
        {
            var fullPath = Path.Combine(_environment.WebRootPath, imagePath.TrimStart('/'));
            await _imageProcessor.CompressImageAsync(fullPath, maxWidth, quality);
            return imagePath;
        }

        private ValidationResult ValidateFile(IFormFile file)
        {
            var result = new ValidationResult();

            // Null or empty file check
            if (file == null || file.Length == 0)
            {
                result.AddError(ImageUploadConstants.FileNotSelectedError);
                return result;
            }

            // File size validation
            if (file.Length > _options.MaxFileSize)
            {
                var fileSizeMB = file.Length / (1024.0 * 1024.0);
                var maxSizeMB = _options.MaxFileSize / (1024 * 1024);
                result.AddError($"{ImageUploadConstants.FileSizeExceededError}: {fileSizeMB:F1}MB (max: {maxSizeMB}MB)");
            }

            // File extension validation
            var extension = Path.GetExtension(file.FileName)?.ToLowerInvariant();
            if (string.IsNullOrEmpty(extension) || !_options.AllowedExtensions.Contains(extension))
            {
                result.AddError($"{ImageUploadConstants.InvalidFileTypeError}: '{extension}'. Allowed: {string.Join(", ", _options.AllowedExtensions)}");
            }

            // Filename validation
            if (string.IsNullOrWhiteSpace(file.FileName) || file.FileName.Length > ImageUploadConstants.MaxFileNameLength)
            {
                result.AddError($"{ImageUploadConstants.InvalidFileNameError} (max {ImageUploadConstants.MaxFileNameLength} characters)");
            }

            // Security validation - check if it's actually an image
            if (!_imageProcessor.IsValidImageFile(file))
            {
                result.AddError(ImageUploadConstants.InvalidImageError);
            }

            // Additional security checks
            if (HasSuspiciousContent(file))
            {
                result.AddError(ImageUploadConstants.SuspiciousContentError);
            }

            return result;
        }

        private static bool HasSuspiciousContent(IFormFile file)
        {
            // Check for suspicious file patterns
            var suspiciousExtensions = new[] { ".exe", ".bat", ".cmd", ".scr", ".pif", ".com" };
            var fileName = file.FileName.ToLowerInvariant();
            
            return suspiciousExtensions.Any(ext => fileName.Contains(ext));
        }




    }
}