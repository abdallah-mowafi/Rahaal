using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.Versioning;

namespace StudyInEgyptMVC.Services
{
    [SupportedOSPlatform("windows")]
    public class SystemDrawingImageProcessor : IImageProcessor
    {
        private readonly ILogger<SystemDrawingImageProcessor> _logger;

        public SystemDrawingImageProcessor(ILogger<SystemDrawingImageProcessor> logger)
        {
            _logger = logger;
        }

        public async Task<ProcessedImageResult> ProcessImageAsync(IFormFile file, ImageProcessingOptions options)
        {
            try
            {
                return await Task.Run(() =>
                {
                    using var stream = file.OpenReadStream();
                    using var image = Image.FromStream(stream);
                    
                    var result = new ProcessedImageResult
                    {
                        Success = true,
                        Width = image.Width,
                        Height = image.Height,
                        FileSize = file.Length
                    };

                    return result;
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to process image: {FileName}", file.FileName);
                return new ProcessedImageResult
                {
                    Success = false,
                    Error = $"Failed to process image: {ex.Message}"
                };
            }
        }

        public async Task<string> GenerateThumbnailAsync(string sourcePath, string thumbnailPath, int size = 300)
        {
            try
            {
                return await Task.Run(() =>
                {
                    using var image = Image.FromFile(sourcePath);
                    var ratio = Math.Min((double)size / image.Width, (double)size / image.Height);
                    var newWidth = (int)(image.Width * ratio);
                    var newHeight = (int)(image.Height * ratio);

                    using var thumbnail = new Bitmap(newWidth, newHeight);
                    using var graphics = Graphics.FromImage(thumbnail);
                    
                    SetHighQualityGraphics(graphics);
                    graphics.DrawImage(image, 0, 0, newWidth, newHeight);
                    
                    var encoder = GetJpegEncoder();
                    var encoderParams = CreateQualityEncoderParams(85);
                    
                    // Ensure directory exists
                    var directory = Path.GetDirectoryName(thumbnailPath);
                    if (!string.IsNullOrEmpty(directory))
                    {
                        Directory.CreateDirectory(directory);
                    }
                    
                    thumbnail.Save(thumbnailPath, encoder, encoderParams);
                    return thumbnailPath;
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to generate thumbnail: {SourcePath} -> {ThumbnailPath}", sourcePath, thumbnailPath);
                throw new ImageProcessingException($"Thumbnail generation failed: {ex.Message}", sourcePath, ex);
            }
        }

        public async Task<string> CompressImageAsync(string imagePath, int maxWidth = 1920, int quality = 85)
        {
            try
            {
                return await Task.Run(() =>
                {
                    using var image = Image.FromFile(imagePath);
                    
                    if (image.Width <= maxWidth) 
                        return imagePath;

                    var ratio = (double)maxWidth / image.Width;
                    var newWidth = maxWidth;
                    var newHeight = (int)(image.Height * ratio);

                    using var compressedImage = new Bitmap(newWidth, newHeight);
                    using var graphics = Graphics.FromImage(compressedImage);
                    
                    SetHighQualityGraphics(graphics);
                    graphics.DrawImage(image, 0, 0, newWidth, newHeight);

                    var encoder = GetJpegEncoder();
                    var encoderParams = CreateQualityEncoderParams(quality);

                    compressedImage.Save(imagePath, encoder, encoderParams);
                    return imagePath;
                });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to compress image: {ImagePath}", imagePath);
                throw new ImageProcessingException($"Image compression failed: {ex.Message}", imagePath, ex);
            }
        }

        public (int Width, int Height) GetImageDimensions(string imagePath)
        {
            try
            {
                using var image = Image.FromFile(imagePath);
                return (image.Width, image.Height);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to get image dimensions: {ImagePath}", imagePath);
                return (0, 0);
            }
        }

        public bool IsValidImageFile(IFormFile file)
        {
            try
            {
                using var stream = file.OpenReadStream();
                using var image = Image.FromStream(stream);
                return image.Width > 0 && image.Height > 0;
            }
            catch
            {
                return false;
            }
        }

        private static void SetHighQualityGraphics(Graphics graphics)
        {
            graphics.CompositingQuality = System.Drawing.Drawing2D.CompositingQuality.HighQuality;
            graphics.InterpolationMode = System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
            graphics.SmoothingMode = System.Drawing.Drawing2D.SmoothingMode.HighQuality;
        }

        private static ImageCodecInfo GetJpegEncoder()
        {
            return ImageCodecInfo.GetImageEncoders()
                .First(c => c.FormatID == ImageFormat.Jpeg.Guid);
        }

        private static EncoderParameters CreateQualityEncoderParams(int quality)
        {
            var encoderParams = new EncoderParameters(1);
            encoderParams.Param[0] = new EncoderParameter(Encoder.Quality, quality);
            return encoderParams;
        }
    }
}