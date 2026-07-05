namespace StudyInEgyptMVC.Services
{
    public enum ErrorType
    {
        Validation,
        NotFound,
        Unauthorized,
        ServerError,
        ExternalService
    }

    public class Result<T>
    {
        public bool IsSuccess { get; private set; }
        public T? Value { get; private set; }
        public string Error { get; private set; } = string.Empty;
        public List<string> Errors { get; private set; } = new();
        public ErrorType ErrorType { get; private set; }

        private Result(bool isSuccess, T? value, string error, ErrorType errorType = ErrorType.ServerError, IEnumerable<string>? errors = null)
        {
            IsSuccess = isSuccess;
            Value = value;
            Error = error;
            ErrorType = errorType;
            if (errors != null)
                Errors.AddRange(errors);
        }

        public static Result<T> Success(T value) => new(true, value, string.Empty);
        
        public static Result<T> Failure(string error, ErrorType errorType = ErrorType.ServerError) => new(false, default, error, errorType);
        
        public static Result<T> Failure(string error, IEnumerable<string> errors, ErrorType errorType = ErrorType.Validation) => new(false, default, error, errorType, errors);

        public static Result<T> ValidationFailure(string error, IEnumerable<string> errors) => Failure(error, errors, ErrorType.Validation);
        
        public static Result<T> NotFound(string error = "Resource not found") => Failure(error, ErrorType.NotFound);

        public static implicit operator Result<T>(T value) => Success(value);

        public TResult Match<TResult>(Func<T, TResult> onSuccess, Func<string, List<string>, ErrorType, TResult> onFailure)
        {
            return IsSuccess ? onSuccess(Value!) : onFailure(Error, Errors, ErrorType);
        }
    }

    public class Result
    {
        public bool IsSuccess { get; private set; }
        public string Error { get; private set; } = string.Empty;
        public List<string> Errors { get; private set; } = new();
        public ErrorType ErrorType { get; private set; }

        private Result(bool isSuccess, string error, ErrorType errorType = ErrorType.ServerError, IEnumerable<string>? errors = null)
        {
            IsSuccess = isSuccess;
            Error = error;
            ErrorType = errorType;
            if (errors != null)
                Errors.AddRange(errors);
        }

        public static Result Success() => new(true, string.Empty);
        
        public static Result Failure(string error, ErrorType errorType = ErrorType.ServerError) => new(false, error, errorType);
        
        public static Result Failure(string error, IEnumerable<string> errors, ErrorType errorType = ErrorType.Validation) => new(false, error, errorType, errors);

        public static Result ValidationFailure(string error, IEnumerable<string> errors) => Failure(error, errors, ErrorType.Validation);
        
        public static Result NotFound(string error = "Resource not found") => Failure(error, ErrorType.NotFound);
    }
}