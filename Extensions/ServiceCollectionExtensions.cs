using StudyInEgyptMVC.Services;
using StudyInEgyptMVC.Data;
using Microsoft.AspNetCore.Server.IIS;
using Microsoft.AspNetCore.Server.Kestrel.Core;
using Microsoft.AspNetCore.Http.Features;
using System.Runtime.Versioning;

namespace StudyInEgyptMVC.Extensions
{
    public static class ServiceCollectionExtensions
    {
        /// <summary>
        /// Registers all gallery-related services with proper dependency hierarchy
        /// </summary>
        [SupportedOSPlatform("windows")]
        public static IServiceCollection AddGalleryServices(this IServiceCollection services, IConfiguration configuration)
        {
            // Configuration options
            services.AddOptions<ImageUploadOptions>()
                .Bind(configuration.GetSection(ImageUploadOptions.SectionName))
                .ValidateDataAnnotations()
                .ValidateOnStart();

            services.AddOptions<GalleryServiceOptions>()
                .Bind(configuration.GetSection(GalleryServiceOptions.SectionName))
                .ValidateDataAnnotations()
                .ValidateOnStart();

            // Infrastructure services (lowest level)
            services.AddSingleton<IPerformanceMonitor, PerformanceMonitor>();
            // services.AddScoped<ICacheStrategy, MemoryCacheStrategy>();
            
            // Data access layer
            services.AddScoped<IGalleryRepository, GalleryRepository>();
            
            // Domain services (middle layer)
            services.AddScoped<IImageProcessor, SystemDrawingImageProcessor>();
            services.AddScoped<IGalleryCacheService, GalleryCacheService>();
            services.AddScoped<IGalleryLoggingService, GalleryLoggingService>();
            services.AddScoped<IGalleryMetricsService, GalleryMetricsService>();
            
            // Application services (highest level)
            services.AddScoped<IImageUploadService, ImageUploadService>();
            services.AddScoped<IGalleryService, GalleryService>();
            
            return services;
        }

        /// <summary>
        /// Registers application services
        /// </summary>
        public static IServiceCollection AddApplicationServices(this IServiceCollection services)
        {
            services.AddScoped<IHomeService, HomeService>();
            services.AddScoped<IEmailService, EmailService>();
            services.AddScoped<IAutoTranslator, AutoTranslator>();
            services.AddScoped<IRoleValidationService, RoleValidationService>();
            services.AddScoped<IAuditLoggingService, AuditLoggingService>();
            // Register cache strategy if not already registered
            // if (!services.Any(x => x.ServiceType == typeof(ICacheStrategy)))
            // {
            //     services.AddScoped<ICacheStrategy, MemoryCacheStrategy>();
            // }
            
            // Register admin permission services (optional - for AdminPermissionsController)
            // services.AddScoped<IAdminPermissionService, AdminPermissionService>();
            // services.AddScoped<ISubAdminService, SubAdminService>();
            
            return services;
        }

        /// <summary>
        /// Configures file upload limits
        /// </summary>
        public static IServiceCollection ConfigureFileUploadLimits(this IServiceCollection services, long maxSizeBytes = 104857600)
        {
            services.Configure<IISServerOptions>(options =>
            {
                options.MaxRequestBodySize = maxSizeBytes;
            });

            services.Configure<KestrelServerOptions>(options =>
            {
                options.Limits.MaxRequestBodySize = maxSizeBytes;
            });

            services.Configure<FormOptions>(options =>
            {
                options.ValueLengthLimit = int.MaxValue;
                options.MultipartBodyLengthLimit = maxSizeBytes;
                options.MultipartHeadersLengthLimit = int.MaxValue;
            });

            return services;
        }
    }
}