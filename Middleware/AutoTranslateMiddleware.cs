using HtmlAgilityPack;
using Microsoft.AspNetCore.Http;
using StudyInEgyptMVC.Services;
using System.Text;
using System.Text.RegularExpressions;

namespace StudyInEgyptMVC.Middleware
{
    // Intercepts HTML responses and machine-translates visible text nodes.
    public class AutoTranslateMiddleware
    {
        private readonly RequestDelegate _next;
        private static readonly Regex _hasLetters = new(@"[\u0621-\u064A\p{L}]", RegexOptions.Compiled);

        public AutoTranslateMiddleware(RequestDelegate next) => _next = next;

        public async Task Invoke(HttpContext context, IAutoTranslator translator)
        {
            // Only for HTML and only when culture is not default English (source content assumed EN)
            var culture = System.Threading.Thread.CurrentThread.CurrentUICulture?.Name ?? "en";
            if (culture.StartsWith("en", StringComparison.OrdinalIgnoreCase) ||
                context.Request.Path.StartsWithSegments("/Localization") ||
                context.Request.Path.StartsWithSegments("/Admin") ||
                context.Request.Path.StartsWithSegments("/css") ||
                context.Request.Path.StartsWithSegments("/js") ||
                context.Request.Path.StartsWithSegments("/images"))
            {
                await _next(context);
                return;
            }

            var originalBody = context.Response.Body;
            await using var buffer = new MemoryStream();
            context.Response.Body = buffer;

            await _next(context); // execute pipeline

            // If not HTML, just copy back
            var contentType = context.Response.ContentType ?? "";
            if (!contentType.Contains("text/html", StringComparison.OrdinalIgnoreCase))
            {
                buffer.Position = 0; await buffer.CopyToAsync(originalBody); context.Response.Body = originalBody; return;
            }

            buffer.Position = 0;
            var htmlText = await new StreamReader(buffer, Encoding.UTF8).ReadToEndAsync();

            // Parse and translate text nodes
            var doc = new HtmlDocument();
            doc.LoadHtml(htmlText);
            var toTranslate = new List<HtmlTextNode>();
            CollectTextNodes(doc.DocumentNode, toTranslate);

            var distinct = toTranslate.Select(n => n.Text.Trim())
                                      .Where(t => t.Length > 0 && _hasLetters.IsMatch(t))
                                      .Distinct()
                                      .ToList();

            var map = new Dictionary<string, string>();
            foreach (var src in distinct)
            {
                var translated = await translator.TranslateAsync(src, culture, context.RequestAborted);
                map[src] = translated;
            }

            foreach (var node in toTranslate)
            {
                var trimmed = node.Text.Trim();
                if (map.TryGetValue(trimmed, out var tr))
                {
                    // Keep original spacing around the text node
                    var leading = node.Text.StartsWith(" ") ? " " : string.Empty;
                    var trailing = node.Text.EndsWith(" ") ? " " : string.Empty;
                    node.Text = leading + tr + trailing;
                }
            }

            var outHtml = new StringBuilder();
            using (var sw = new StringWriter(outHtml)) { doc.Save(sw); }
            var outBytes = Encoding.UTF8.GetBytes(outHtml.ToString());
            context.Response.ContentLength = outBytes.Length;
            await originalBody.WriteAsync(outBytes, 0, outBytes.Length, context.RequestAborted);
            context.Response.Body = originalBody;
        }

        private static readonly HashSet<string> _skipTags = new(StringComparer.OrdinalIgnoreCase)
        { "script", "style", "noscript", "code", "pre", "kbd", "samp" };

        private static void CollectTextNodes(HtmlNode node, List<HtmlTextNode> bag)
        {
            if (node.NodeType == HtmlNodeType.Text)
            {
                var t = (HtmlTextNode)node;
                if (!string.IsNullOrWhiteSpace(t.Text)) bag.Add(t);
                return;
            }
            if (_skipTags.Contains(node.Name)) return;
            foreach (var child in node.ChildNodes) CollectTextNodes(child, bag);
        }
    }
}
