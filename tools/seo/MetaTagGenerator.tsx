"use client";

import { useState } from "react";
import { Copy, Check, Eye } from "lucide-react";

export default function MetaTagGenerator() {
  const [title, setTitle] = useState("ToolNova Workspace — Local In-Browser Utilities Suite");
  const [description, setDescription] = useState("Run highly secure offline-first developer text, calculators, images, pdf, and seo tools locally in-browser safely without lag.");
  const [keywords, setKeywords] = useState("tools, developer, base64, JSON, word count, calculators");
  const [author, setAuthor] = useState("ToolNova Inc.");
  const [copied, setCopied] = useState(false);

  const metaHtml = [
    `<!-- HTML Primary Meta Tags -->`,
    `<title>${title}</title>`,
    `<meta name="title" content="${title}">`,
    `<meta name="description" content="${description}">`,
    `<meta name="keywords" content="${keywords}">`,
    `<meta name="author" content="${author}">`,
    ``,
    `<!-- Open Graph / Facebook -->`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:title" content="${title}">`,
    `<meta property="og:description" content="${description}">`,
    ``,
    `<!-- Twitter Card -->`,
    `<meta property="twitter:card" content="summary_large_image">`,
    `<meta property="twitter:title" content="${title}">`,
    `<meta property="twitter:description" content="${description}">`
  ].join("\n");

  const handleCopy = () => {
    navigator.clipboard.writeText(metaHtml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">SEO Meta Tag Generator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Generate indexable HTML head metadata, customize OpenGraph properties, and view live Google search previews.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Settings Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">Metadata Parameters</h4>
          <div className="space-y-3">
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Page Title ({title.length} chars)</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={70}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Meta Description ({description.length} chars)</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={160}
                rows={3}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
                data-hoverable
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Keywords (Comma separated)</span>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400">Author Entity Name</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
                data-hoverable
              />
            </div>
          </div>
        </div>

        {/* Live Preview Box */}
        <div className="space-y-6">
          {/* Simulated Google Search result mockup */}
          <div className="glass p-5 rounded-3xl border border-blue-500/15 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> Simulated Search Listing
            </h4>
            <div className="p-4 rounded-2xl bg-white text-slate-900 border border-slate-200">
              <span className="text-[10px] text-slate-500 font-medium">https://toolnova.net</span>
              <h4 className="text-sm font-bold text-blue-800 hover:underline cursor-pointer leading-tight truncate">
                {title || "Please enter a title"}
              </h4>
              <p className="text-[11px] text-slate-700 leading-normal mt-1 line-clamp-2">
                {description || "Please enter a meta description details."}
              </p>
            </div>
          </div>

          {/* HTML Output Code Panel */}
          <div className="glass p-5 rounded-3xl border border-blue-500/15 space-y-3 relative">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">Generated Code</h4>
              <button
                onClick={handleCopy}
                className="p-2 rounded-lg bg-blue-500 hover:bg-blue-600 text-white transition-colors"
                data-hoverable
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <pre className="text-[9px] font-mono p-3.5 rounded-xl bg-slate-950 text-slate-200 overflow-x-auto max-h-[140px] leading-relaxed">
              {metaHtml}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
