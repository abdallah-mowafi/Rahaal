using System.Collections.Concurrent;
using System.Diagnostics;

namespace StudyInEgyptMVC.Services
{
    public interface IPerformanceMonitor
    {
        IDisposable StartOperation(string operationName);
        void RecordMetric(string metricName, double value, string? unit = null);
        Task<PerformanceReport> GetReportAsync(TimeSpan? period = null);
    }

    public class PerformanceReport
    {
        public Dictionary<string, OperationMetrics> Operations { get; set; } = new();
        public Dictionary<string, CustomMetric> CustomMetrics { get; set; } = new();
        public TimeSpan ReportPeriod { get; set; }
        public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
        public int TotalOperations { get; set; }
        public double OverallSuccessRate { get; set; }
        public TimeSpan AverageExecutionTime { get; set; }
    }

    public class OperationMetrics
    {
        public string OperationName { get; set; } = string.Empty;
        public int TotalCount { get; set; }
        public int SuccessCount { get; set; }
        public int FailureCount { get; set; }
        public TimeSpan TotalExecutionTime { get; set; }
        public TimeSpan AverageExecutionTime { get; set; }
        public TimeSpan MinExecutionTime { get; set; } = TimeSpan.MaxValue;
        public TimeSpan MaxExecutionTime { get; set; }
        public double SuccessRate => TotalCount > 0 ? (double)SuccessCount / TotalCount * 100 : 0;
    }

    public class CustomMetric
    {
        public string Name { get; set; } = string.Empty;
        public double Value { get; set; }
        public string? Unit { get; set; }
        public DateTime RecordedAt { get; set; } = DateTime.UtcNow;
        public int Count { get; set; } = 1;
        public double Average { get; set; }
        public double Min { get; set; }
        public double Max { get; set; }
    }


}