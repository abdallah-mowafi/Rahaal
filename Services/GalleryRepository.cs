using Microsoft.EntityFrameworkCore;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;

namespace StudyInEgyptMVC.Services
{
    public class GalleryRepository : IGalleryRepository
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<GalleryRepository> _logger;

        public GalleryRepository(ApplicationDbContext context, ILogger<GalleryRepository> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<GalleryImage> AddAsync(GalleryImage image)
        {
            try
            {
                // Validate the entity before adding
                if (image == null)
                    throw new ArgumentNullException(nameof(image), "Image entity cannot be null");

                _context.GalleryImages.Add(image);
                await _context.SaveChangesAsync();
                
                _logger.LogDebug("Successfully added gallery image with ID {ImageId}", image.Id);
                return image;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Database error while adding gallery image");
                throw new InvalidOperationException("Failed to save image to database", ex);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error while adding gallery image");
                throw;
            }
        }

        public async Task<GalleryImage?> GetByIdAsync(int id)
        {
            try
            {
                var image = await _context.GalleryImages.FindAsync(id);
                return image;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve gallery image with ID {ImageId}", id);
                throw;
            }
        }

        public async Task<List<GalleryImage>> GetAllAsync(int skip = 0, int take = 50)
        {
            try
            {
                var images = await _context.GalleryImages
                    .OrderBy(g => g.SortOrder)
                    .ThenByDescending(g => g.CreatedAt)
                    .Skip(skip)
                    .Take(take)
                    .AsNoTracking()
                    .ToListAsync();

                return images;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve gallery images");
                throw;
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            try
            {
                var image = await GetByIdAsync(id);
                if (image == null)
                    return false;

                _context.GalleryImages.Remove(image);
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to delete gallery image with ID {ImageId}", id);
                throw;
            }
        }

        public async Task<int> GetNextSortOrderAsync()
        {
            try
            {
                var hasImages = await _context.GalleryImages.AnyAsync();
                if (!hasImages)
                    return 1;
                
                var maxOrder = await _context.GalleryImages.MaxAsync(g => g.SortOrder);
                return maxOrder + 1;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get next sort order");
                throw;
            }
        }

        public async Task<int> GetCountAsync()
        {
            try
            {
                var count = await _context.GalleryImages.CountAsync();
                return count;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get gallery images count");
                throw;
            }
        }

        public async Task UpdateSortOrdersAsync(Dictionary<int, int> imageIdToSortOrder)
        {
            try
            {
                using var transaction = await _context.Database.BeginTransactionAsync();
                
                foreach (var kvp in imageIdToSortOrder)
                {
                    var image = await GetByIdAsync(kvp.Key);
                    if (image != null)
                    {
                        image.SortOrder = kvp.Value;
                        image.UpdatedAt = DateTime.UtcNow;
                    }
                }
                
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update sort orders");
                throw;
            }
        }

        public async Task<bool> UpdateCaptionAsync(int id, string? caption)
        {
            try
            {
                // Use ExecuteUpdateAsync for better performance (EF Core 7+)
                var rowsAffected = await _context.GalleryImages
                    .Where(g => g.Id == id)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(g => g.Caption, caption)
                        .SetProperty(g => g.UpdatedAt, DateTime.UtcNow));
                
                return rowsAffected > 0;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update caption for image {ImageId}", id);
                throw;
            }
        }

        public async Task<List<GalleryImage>> GetByIdsAsync(IEnumerable<int> ids)
        {
            try
            {
                var images = await _context.GalleryImages
                    .Where(g => ids.Contains(g.Id))
                    .ToListAsync();
                return images;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve images by IDs");
                throw;
            }
        }

        public async Task<bool> ExistsAsync(int id)
        {
            try
            {
                var exists = await _context.GalleryImages.AnyAsync(g => g.Id == id);
                return exists;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to check if image exists with ID {ImageId}", id);
                throw;
            }
        }

        public async Task<int> BulkDeleteAsync(IEnumerable<int> ids)
        {
            try
            {
                using var transaction = await _context.Database.BeginTransactionAsync();
                
                var images = await GetByIdsAsync(ids);
                if (!images.Any())
                    return 0;

                _context.GalleryImages.RemoveRange(images);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                
                return images.Count;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to bulk delete images");
                throw;
            }
        }

        public async Task<GalleryImage> UpdateAsync(GalleryImage image)
        {
            try
            {
                if (image == null)
                    throw new ArgumentNullException(nameof(image), "Image entity cannot be null");

                _context.GalleryImages.Update(image);
                await _context.SaveChangesAsync();
                
                _logger.LogDebug("Successfully updated gallery image with ID {ImageId}", image.Id);
                return image;
            }
            catch (DbUpdateException ex)
            {
                _logger.LogError(ex, "Database error while updating gallery image with ID {ImageId}", image?.Id);
                throw new InvalidOperationException("Failed to update image in database", ex);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Unexpected error while updating gallery image with ID {ImageId}", image?.Id);
                throw;
            }
        }

        public async Task<bool> UpdateMultilingualCaptionsAsync(int id, string? caption = null, string? captionAr = null, string? captionEn = null, string? captionFr = null)
        {
            try
            {
                var image = await GetByIdAsync(id);
                if (image == null)
                    return false;

                // Only update non-null values
                if (caption != null) image.Caption = caption;
                if (captionAr != null) image.CaptionAr = captionAr;
                if (captionEn != null) image.CaptionEn = captionEn;
                if (captionFr != null) image.CaptionFr = captionFr;
                
                image.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to update multilingual captions for image {ImageId}", id);
                throw;
            }
        }

        public async Task<List<GalleryImage>> GetPublicGalleryAsync(int maxImages = 50)
        {
            try
            {
                var images = await _context.GalleryImages
                    .OrderBy(g => g.SortOrder)
                    .ThenByDescending(g => g.CreatedAt)
                    .Take(maxImages)
                    .AsNoTracking()
                    .ToListAsync();

                return images;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to retrieve public gallery images");
                throw;
            }
        }
    }
}