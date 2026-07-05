using System.Collections.Concurrent;
using System.Diagnostics;

namespace StudyInEgyptMVC.Services
{
    public class PerformanceMonitor : IPerformanceMonitor
    {
        private readonly ConcurrentDictionary<string, OperationMetrics> _operations = new();
        private readonly ConcurrentDictionary<string, CustomMetric> _customMetrics = new();
        private readonly ILogger<PerformanceMonitor> _logger;

        public PerformanceMonitor(ILogger<PerformanceMonitor> logger)
        {
            _logger = logger;
        }

        public IDisposable StartOperation(string operationName)
        {
            return new OperationTimer(operationName, this, _logger);
        }

        public void RecordMetric(string metricName, double value, string? unit = null)
        {
            _customMetrics.AddOrUpdate(metricName, 
                new CustomMetric 
                { 
                    Name = metricName, 
                    Value = value, 
                    Unit = unit,
                    Average = value,
                    Min = value,
                    Max = value
                },
                (key, existing) =>
                {
                    existing.Count++;
                    existing.Average = (existing.Average * (existing.Count - 1) + value) / existing.Count;
                    existing.Min = Math.Min(existing.Min, value);
                    existing.Max = Math.Max(existing.Max, value);
                    existing.Value = value; // Keep latest value
                    return existing;
                });
        }

        public Task<PerformanceReport> GetReportAsync(TimeSpan? period = null)
        {
            var report = new PerformanceReport
            {
                ReportPeriod = period ?? TimeSpan.FromHours(24),
                Operations = new Dictionary<string, OperationMetrics>(_operations),
                CustomMetrics = new Dictionary<string, CustomMetric>(_customMetrics)
            };

            // Calculate overall metrics
            report.TotalOperations = report.Operations.Values.Sum(o => o.TotalCount);
            report.OverallSuccessRate = report.TotalOperations > 0 
                ? report.Operations.Values.Sum(o => o.SuccessCount) / (double)report.TotalOperations * 100 
                : 0;
            
            var totalTime = report.Operations.Values.Aggregate(TimeSpan.Zero, (sum, op) => sum + op.TotalExecutionTime);
            report.AverageExecutionTime = report.TotalOperations > 0 
                ? TimeSpan.FromMilliseconds(totalTime.TotalMilliseconds / report.TotalOperations)
                : TimeSpan.Zero;

            return Task.FromResult(report);
        }

        internal void RecordOperation(string operationName, TimeSpan executionTime, bool success)
        {
            _operations.AddOrUpdate(operationName,
                new OperationMetrics
                {
                    OperationName = operationName,
                    TotalCount = 1,
                    SuccessCount = success ? 1 : 0,
                    FailureCount = success ? 0 : 1,
                    TotalExecutionTime = executionTime,
                    AverageExecutionTime = executionTime,
                    MinExecutionTime = executionTime,
                    MaxExecutionTime = executionTime
                },
                (key, existing) =>
                {
                    existing.TotalCount++;
                    if (success) existing.SuccessCount++;
                    else existing.FailureCount++;
                    
                    existing.TotalExecutionTime += executionTime;
                    existing.AverageExecutionTime = TimeSpan.FromMilliseconds(
                        existing.TotalExecutionTime.TotalMilliseconds / existing.TotalCount);
                    
                    if (executionTime < existing.MinExecutionTime)
                        existing.MinExecutionTime = executionTime;
                    if (executionTime > existing.MaxExecutionTime)
                        existing.MaxExecutionTime = executionTime;
                    
                    return existing;
                });
        }

        private class OperationTimer : IDisposable
        {
            private readonly string _operationName;
            private readonly PerformanceMonitor _monitor;
            private readonly ILogger _logger;
            private readonly Stopwatch _stopwatch;
            private bool _disposed;
            private bool _success = true; // Default to success

            public OperationTimer(string operationName, PerformanceMonitor monitor, ILogger logger)
            {
                _operationName = operationName;
                _monitor = monitor;
                _logger = logger;
                _stopwatch = Stopwatch.StartNew();
            }

            public void MarkAsFailure()
            {
                _success = false;
            }

            public void Dispose()
            {
                if (_disposed) return;
                
                try
                {
                    _stopwatch.Stop();
                    var executionTime = _stopwatch.Elapsed;
                    
                    _monitor.RecordOperation(_operationName, executionTime, _success);
                    
                    _logger.LogDebug("Operation {OperationName} completed in {ExecutionTime}ms with status: {Status}", 
                        _operationName, executionTime.TotalMilliseconds, _success ? "Success" : "Failure");
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Error recording operation metrics for {OperationName}", _operationName);
                }
                finally
                {
                    _disposed = true;
                }
            }
        }
    }
}