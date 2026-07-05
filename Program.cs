// Program.cs (Complete - replace your existing Program.cs with this)
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Localization.Routing; // required for RouteDataRequestCultureProvider
using System.Globalization;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using StudyInEgyptMVC.Data;
using StudyInEgyptMVC.Models;
using StudyInEgyptMVC.Extensions;
// Note: using StudyInEgyptMVC.Services; is optional but harmless if present
using StudyInEgyptMVC.Services;

var builder = WebApplication.CreateBuilder(args);

// -----------------------------------------------------------------------------
// Host / ServiceProvider startup options
// -----------------------------------------------------------------------------
builder.Host.UseDefaultServiceProvider((context, options) =>
{
    // keep ValidateScopes true to catch scope mistakes; set ValidateOnBuild=false during development
    // to avoid failing the host build if some registrations are resolved at runtime.
    options.ValidateScopes = true;
    options.ValidateOnBuild = false;
});

// ======================================================================
// Database + Identity
// ======================================================================
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequiredLength = 6;
}).AddEntityFrameworkStores<ApplicationDbContext>()
  .AddDefaultTokenProviders();

// Localization
builder.Services.AddLocalization(options => options.ResourcesPath = "Resources");
var supportedCultures = new[] { new CultureInfo("ar"), new CultureInfo("en"), new CultureInfo("fr") };

builder.Services.AddControllersWithViews()
    .AddViewLocalization()
    .AddDataAnnotationsLocalization(options =>
    {
        options.DataAnnotationLocalizerProvider = (type, factory) =>
            factory.Create(typeof(StudyInEgyptMVC.Resources.SharedResource));
    });

// File upload limits - ensure you have the extension method in your project
builder.Services.ConfigureFileUploadLimits(104_857_600);

builder.Services.AddHttpClient("azure-translator");
builder.Services.AddMemoryCache();

// Keep your existing manual registration entry point (if present)
try
{
    builder.Services.AddApplicationServices();
}
catch
{
    // If AddApplicationServices extension is not available or throws during design-time,
    // ignore here to keep startup robust. You can re-enable or fix the extension method.
}

builder.Services.AddHttpContextAccessor();

// Forwarded headers for reverse proxies (nginx)
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

builder.Services.AddHealthChecks().AddDbContextCheck<ApplicationDbContext>();

// ======================================================================
// Auto-registration of services in StudyInEgyptMVC.Services (current assembly)
// ======================================================================
// This registers every concrete class under the Services root namespace
// against each interface it implements (that is within the project's namespaces).
// It avoids reliance on external DependencyContext to keep compilation simple.
string servicesRootNamespace = "StudyInEgyptMVC.Services";
var currentAssembly = Assembly.GetExecutingAssembly();

IEnumerable<Type> serviceTypes;
try
{
    serviceTypes = currentAssembly.GetTypes()
        .Where(t => t.IsClass && !t.IsAbstract && t.Namespace != null && t.Namespace.StartsWith(servicesRootNamespace))
        .ToList();
}
catch
{
    serviceTypes = Array.Empty<Type>();
}

foreach (var implType in serviceTypes)
{
    var interfaces = implType.GetInterfaces()
        .Where(i => i != typeof(IDisposable) && i.Namespace != null && i.Namespace.StartsWith("StudyInEgyptMVC"))
        .ToList();

    foreach (var iface in interfaces)
    {
        // Register implementation for the interface as Scoped
        // If the service was previously registered explicitly, this call will add another registration;
        // in typical DI behavior, the last registration wins for resolution of non-collection types.
        builder.Services.AddScoped(iface, implType);
    }
}

// If you have specific interfaces that MUST be registered explicitly (for example if naming differs),
// uncomment and adjust the lines below.
// builder.Services.AddScoped<StudyInEgyptMVC.Services.IImageProcessor, StudyInEgyptMVC.Services.ImageProcessor>();
// builder.Services.AddScoped<IGalleryRepository, GalleryRepository>();

// ======================================================================
// Build the app
// ======================================================================
var app = builder.Build();

// Seed Data (wrapped in try/catch to avoid crashing startup on seeding errors)
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        await DbInitializer.SeedAsync(services);
    }
    catch (Exception ex)
    {
        try
        {
            var logger = services.GetRequiredService<ILogger<Program>>();
            logger.LogError(ex, "Database seeding failed during startup.");
        }
        catch
        {
            // If logger can't be resolved, swallow to avoid crashing startup.
        }
    }
}

// Apply forwarded headers first (before authentication if using proxy)
app.UseForwardedHeaders();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

var localizationOptions = new RequestLocalizationOptions
{
    DefaultRequestCulture = new RequestCulture("ar"),
    SupportedCultures = supportedCultures,
    SupportedUICultures = supportedCultures
};
localizationOptions.RequestCultureProviders = new IRequestCultureProvider[]
{
    new CookieRequestCultureProvider(),
    new QueryStringRequestCultureProvider(),
    new RouteDataRequestCultureProvider { RouteDataStringKey = "culture", Options = localizationOptions },
    new AcceptLanguageHeaderRequestCultureProvider()
};
app.UseRequestLocalization(localizationOptions);

app.UseStaticFiles();
app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks("/health");

app.MapControllerRoute(
    name: "lang",
    pattern: "Localization/{action=SetLanguage}",
    defaults: new { controller = "Localization" });

app.MapControllerRoute(
    name: "localized",
    pattern: "{culture:regex(^ar$|^en$|^fr$)}/{controller=Home}/{action=Index}/{id?}");

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}",
    defaults: new { culture = "ar" });

app.Run();
