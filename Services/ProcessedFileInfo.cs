namespace StudyInEgyptMVC.Services
{
    public class ProcessedFileInfo
    {
        public string FileName { get; set; } = string.Empty;
        public string ThumbnailFileName { get; set; } = string.Empty;
        public string FullImagePath { get; set; } = string.Empty;
        public string FullThumbnailPath { get; set; } = string.Empty;
        public string RelativeImagePath { get; set; } = string.Empty;
        public string RelativeThumbnailPath { get; set; } = string.Empty;
        public int Width { get; set; }
        public int Height { get; set; }
    }

    public class ValidationResult
    {
        public bool IsValid { get; set; } = true;
        public List<string> Errors { get; set; } = new();

        public void AddError(string error)
        {
            Errors.Add(error);
            IsValid = false;
        }

        public void AddErrors(IEnumerable<string> errors)
        {
            Errors.AddRange(errors);
            if (Errors.Count > 0)
                IsValid = false;
        }
    }
}