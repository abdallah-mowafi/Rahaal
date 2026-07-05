using Microsoft.Extensions.Caching.Memory;
using System.Net.Http.Json;
using System.Text;

namespace StudyInEgyptMVC.Services
{
    public interface IAutoTranslator
    {
        Task<string> TranslateAsync(string text, string toCulture, CancellationToken ct = default);
    }

    public class AutoTranslator : IAutoTranslator
    {
        private readonly IHttpClientFactory _http;
        private readonly IMemoryCache _cache;
        private readonly IConfiguration _cfg;
        private readonly ILogger<AutoTranslator> _logger;

        public AutoTranslator(IHttpClientFactory http, IMemoryCache cache, IConfiguration cfg, ILogger<AutoTranslator> logger)
        {
            _http = http; _cache = cache; _cfg = cfg; _logger = logger;
        }

        public async Task<string> TranslateAsync(string text, string toCulture, CancellationToken ct = default)
        {
            if (string.IsNullOrWhiteSpace(text)) return text;
            // Normalize target to two-letter if provided like en-US
            var to = toCulture?.Split('-')[0] ?? "ar";
            var cacheKey = $"auto:{to}:{text}";
            if (_cache.TryGetValue(cacheKey, out string? cached) && cached is not null) return cached;

            var provider = _cfg["AutoTranslate:Provider"]?.ToLowerInvariant() ?? "azure";
            string translated = text;
            try
            {
                if (provider == "azure")
                {
                    translated = await AzureTranslateAsync(text, to, ct) ?? text;
                }
                else if (provider == "libre")
                {
                    translated = await LibreTranslateAsync(text, to, ct) ?? text;
                }
                else
                {
                    // No-op provider (for offline/dev) simply returns original text
                    translated = text;
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "AutoTranslate failed; returning original text");
                translated = text;
            }

            _cache.Set(cacheKey, translated, new MemoryCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = TimeSpan.FromDays(14)
            });
            return translated;
        }

        private async Task<string?> AzureTranslateAsync(string text, string to, CancellationToken ct)
        {
            var key = _cfg["AutoTranslate:Azure:Key"];
            var region = _cfg["AutoTranslate:Azure:Region"];
            var endpoint = _cfg["AutoTranslate:Azure:Endpoint"] ?? "https://api.cognitive.microsofttranslator.com";
            if (string.IsNullOrWhiteSpace(key) || string.IsNullOrWhiteSpace(region)) return text;

            var client = _http.CreateClient("azure-translator");
            var route = $"/translate?api-version=3.0&to={to}";
            using var req = new HttpRequestMessage(HttpMethod.Post, endpoint + route);
            req.Headers.Add("Ocp-Apim-Subscription-Key", key);
            req.Headers.Add("Ocp-Apim-Subscription-Region", region);
            req.Content = JsonContent.Create(new[] { new { Text = text } });

            var resp = await client.SendAsync(req, ct);
            if (!resp.IsSuccessStatusCode) return text;

            using var doc = await resp.Content.ReadFromJsonAsync<dynamic>(cancellationToken: ct);
            try
            {
                // shape: [ { translations: [ { text: "..." } ] } ]
                return (string?)doc[0].translations[0].text;
            }
            catch { return text; }
        }

        private async Task<string?> LibreTranslateAsync(string text, string to, CancellationToken ct)
        {
            var endpoint = _cfg["AutoTranslate:Libre:Endpoint"]; // e.g. https://libretranslate.com
            if (string.IsNullOrWhiteSpace(endpoint)) return text;
            var apiKey = _cfg["AutoTranslate:Libre:ApiKey"]; // optional
            var client = _http.CreateClient("azure-translator");
            var payload = new Dictionary<string, string>
            {
                ["q"] = text,
                ["source"] = "auto",
                ["target"] = to
            };
            if (!string.IsNullOrWhiteSpace(apiKey)) payload["api_key"] = apiKey;
            using var req = new HttpRequestMessage(HttpMethod.Post, endpoint.TrimEnd('/') + "/translate")
            {
                Content = new FormUrlEncodedContent(payload)
            };
            var resp = await client.SendAsync(req, ct);
            if (!resp.IsSuccessStatusCode) return text;
            var doc = await resp.Content.ReadFromJsonAsync<dynamic>(cancellationToken: ct);
            try { return (string?)doc.translatedText ?? text; } catch { return text; }
        }
    }
}
