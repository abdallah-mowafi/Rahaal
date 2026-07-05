namespace StudyInEgyptMVC.Services
{
    public class ImageValidationException : Exception
    {
        public List<string> ValidationErrors { get; }

        public ImageValidationException(string message, List<string> validationErrors) 
            : base(message)
        {
            ValidationErrors = validationErrors;
        }

        public ImageValidationException(string message, string validationError) 
            : base(message)
        {
            ValidationErrors = new List<string> { validationError };
        }
    }

    public class ImageProcessingException : Exception
    {
        public string? FilePath { get; }

        public ImageProcessingException(string message, string? filePath = null, Exception? innerException = null) 
            : base(message, innerException)
        {
            FilePath = filePath;
        }
    }
}