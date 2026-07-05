using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public class GalleryService : IGalleryService
    {
        private readonly IGalleryRepository _repository;
        private readonly IImageUploadService _uploadService;
        private readonly IGalleryCacheService _cacheService;
        private readonly IGalleryLoggingService _loggingService;
        private readonly ILogger<GalleryService> _logger;

        public GalleryService(
            IGalleryRepository repository,
            IImageUploadService uploadService,
            IGalleryCacheService cacheService,
            IGalleryLoggingService loggingService,
            ILogger<GalleryService> logger)
        {
            _repository = repository;
            _uploadService = uploadService;
            _cacheService = cacheService;
            _loggingService = loggingService;
            _logger = logger;
        }

        public async Task<Result<List<GalleryImage>>> GetGalleryImagesAsync(int skip = 0, int take = 50)
        {
            try
            {
                var cacheKey = $"gallery_images_{skip}_{take}";
                var images = await _cacheService.GetCachedGalleryAsync(cacheKey, 
                    () => _repository.GetAllAsync(skip, take));
                
                return Result<List<GalleryImage>>.Success(images);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get gallery images");
                return Result<List<GalleryImage>>.Failure("Failed to retrieve gallery images", ErrorType.ServerError);
            }
        }

        public async Task<Result<GalleryImage>> GetImageByIdAsync(int id)
        {
            try
            {
                var image = await _repository.GetByIdAsync(id);
                return image != null 
                    ? Result<GalleryImage>.Success(image)
                    : Result<GalleryImage>.NotFound("Image not found");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get image by ID: {ImageId}", id);
                return Result<GalleryImage>.Failure("Failed to retrieve image", ErrorType.ServerError);
            }
        }

        public async Task<Result<int>> GetTotalImageCountAsync()
        {
            try
            {
                var count = await _cacheService.GetCachedCountAsync(() => _repository.GetCountAsync());
                return Result<int>.Success(count);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get total image count");
                return Result<int>.Failure("Failed to get image count", ErrorType.ServerError);
            }
        }

        public async Task<Result<List<GalleryImage>>> GetPublicGalleryAsync(string? culture = null)
        {
            try
            {
                var cacheKey = $"public_gallery_{culture ?? "default"}";
                var images = await _cacheService.GetCachedGalleryAsync(cacheKey,
                    () => _repository.GetAllAsync(0, 100)); // Get more for public display
                
                return Result<List<GalleryImage>>.Success(images);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get public gallery");
                return Result<List<GalleryImage>>.Failure("Failed to retrieve gallery", ErrorType.ServerError);
            }
        }

        public async Task<Result<GalleryImage>> UploadImageAsync(IFormFile file, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null)
        {
            try
            {
                var uploadResult = await _uploadService.UploadImageAsync(file, caption);
                if (!uploadResult.Success || uploadResult.Image == null)
                {
                    return Result<GalleryImage>.Failure(uploadResult.Message, uploadResult.Errors, ErrorType.Validation);
                }

                // Update multilingual captions if provided
                if (!string.IsNullOrEmpty(captionAr) || !string.IsNullOrEmpty(captionEn) || !string.IsNullOrEmpty(captionFr))
                {
                    var image = uploadResult.Image;
                    image.CaptionAr = captionAr;
                    image.CaptionEn = captionEn;
                    image.CaptionFr = captionFr;
                    image.UpdatedAt = DateTime.UtcNow;
                    
                    await _repository.UpdateAsync(image);
                }

                _cacheService.InvalidateGalleryCache();
                _loggingService.LogImageUpload(file.FileName, file.Length, "system");
                return Result<GalleryImage>.Success(uploadResult.Image);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to upload image: {FileName}", file.FileName);
                _loggingService.LogUploadError(file.FileName, ex.Message, "system");
                return Result<GalleryImage>.Failure("Failed to upload image", ErrorType.ServerError);
            }
        }

        public async Task<Result> DeleteImageAsync(int id)
        {
            try
            {
                var success = await _uploadService.DeleteImageAsync(id);
                if (success)
                {
                    _cacheService.InvalidateGalleryCache();
                    _loggingService.LogImageDelete(id, "system");
                    return Result.Success();
                }
                
                return Result.NotFound("Image not found or already deleted");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete image: {ImageId}", id);
                return Result.Failure("Failed to delete image", ErrorType.ServerError);
            }
        }

        public async Task<Result> UpdateImageCaptionsAsync(int id, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null)
        {
            try
            {
                var image = await _repository.GetByIdAsync(id);
                if (image == null)
                {
                    return Result.NotFound("Image not found");
                }

                // Update captions
                if (caption != null) image.Caption = caption;
                if (captionAr != null) image.CaptionAr = captionAr;
                if (captionEn != null) image.CaptionEn = captionEn;
                if (captionFr != null) image.CaptionFr = captionFr;
                
                image.UpdatedAt = DateTime.UtcNow;

                await _repository.UpdateAsync(image);
                
                _cacheService.InvalidateGalleryCache();
                _loggingService.LogImageUpdate(id, "captions", "system");
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update image captions: {ImageId}", id);
                return Result.Failure("Failed to update captions", ErrorType.ServerError);
            }
        }

        public async Task<Result> UpdateImageOrderAsync(Dictionary<int, int> imageIdToSortOrder)
        {
            try
            {
                await _repository.UpdateSortOrdersAsync(imageIdToSortOrder);
                _cacheService.InvalidateGalleryCache();
                _loggingService.LogBulkOperation("sort_order_update", imageIdToSortOrder.Count, "system");
                return Result.Success();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update image order");
                return Result.Failure("Failed to update image order", ErrorType.ServerError);
            }
        }

        public async Task<Result<int>> BulkDeleteImagesAsync(IEnumerable<int> imageIds)
        {
            try
            {
                var deletedCount = 0;
                var errors = new List<string>();

                foreach (var id in imageIds)
                {
                    var success = await _uploadService.DeleteImageAsync(id);
                    if (success)
                    {
                        deletedCount++;
                    }
                    else
                    {
                        errors.Add($"Failed to delete image {id}");
                    }
                }

                _cacheService.InvalidateGalleryCache();
                _loggingService.LogBulkOperation("bulk_delete", deletedCount, "system");
                
                if (errors.Any())
                {
                    return Result<int>.Failure($"Deleted {deletedCount} images with errors", errors, ErrorType.Validation);
                }

                return Result<int>.Success(deletedCount);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to bulk delete images");
                return Result<int>.Failure("Failed to delete images", ErrorType.ServerError);
            }
        }
    }
}