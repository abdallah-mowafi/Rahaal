using StudyInEgyptMVC.Attributes;
using System.ComponentModel.DataAnnotations;
using System.Runtime.Versioning;

namespace StudyInEgyptMVC.ViewModels
{
    [SupportedOSPlatform("windows")]
    public class GalleryUploadViewModel
    {
        [Required(ErrorMessage = "Please select at least one image file")]
        [ImageFileCollection(maxFiles: 10, maxFileSize: 50 * 1024 * 1024)]
        public IFormFileCollection Files { get; set; } = null!;

        [StringLength(200, ErrorMessage = "Caption cannot exceed 200 characters")]
        public string? Caption { get; set; }

        [StringLength(200, ErrorMessage = "Arabic caption cannot exceed 200 characters")]
        public string? CaptionAr { get; set; }

        [StringLength(200, ErrorMessage = "English caption cannot exceed 200 characters")]
        public string? CaptionEn { get; set; }

        [StringLength(200, ErrorMessage = "French caption cannot exceed 200 characters")]
        public string? CaptionFr { get; set; }
    }

    public class GalleryManagementViewModel
    {
        public List<GalleryImageViewModel> Images { get; set; } = new();
        public int CurrentPage { get; set; }
        public int TotalPages { get; set; }
        public int TotalImages { get; set; }
        public int PageSize { get; set; }
    }

    public class GalleryImageViewModel
    {
        public int Id { get; set; }
        public string ImagePath { get; set; } = string.Empty;
        public string? ThumbnailPath { get; set; }
        public string? Caption { get; set; }
        public string FormattedFileSize { get; set; } = string.Empty;
        public string Dimensions { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int SortOrder { get; set; }

        public static GalleryImageViewModel FromModel(StudyInEgyptMVC.Models.GalleryImage model)
        {
            return new GalleryImageViewModel
            {
                Id = model.Id,
                ImagePath = model.ImagePath,
                ThumbnailPath = model.ThumbnailPath,
                Caption = model.Caption,
                FormattedFileSize = model.GetFormattedFileSize(),
                Dimensions = model.Width > 0 && model.Height > 0 ? $"{model.Width} × {model.Height}" : "",
                CreatedAt = model.CreatedAt,
                SortOrder = model.SortOrder
            };
        }
    }
}