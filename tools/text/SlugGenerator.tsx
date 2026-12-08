"use client";

import { useState } from "react";
import { Copy, Check, Sparkles } from "lucide-react";

export default function SlugGenerator() {
  const [text, setText] = useState("ToolNova Workspace: Free Client-Side Developer Tools!");
  const [slug, setSlug] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    if (!text) return;
    const generated = text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "") // Remove non-word chars
      .replace(/[\s_-]+/g, "-") // Replace spaces/underscores with single hyphen
      .replace(/^-+|-+$/g, ""); // Trim hyphens
    setSlug(generated);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(slug);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">SEO Slug Generator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transform headlines or article titles into URL-compliant lowercase hyphenated paths.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Input Headline String</span>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="E.g. My Awesome Article!"
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500"
              data-hoverable
            />
          </div>

          <button
            onClick={handleGenerate}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            data-hoverable
          >
            <Sparkles className="w-3.5 h-3.5" /> Compile Path Slug
          </button>
        </div>

        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[180px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Output Result</span>
              {slug && (
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                  data-hoverable
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {slug ? (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[120px] leading-relaxed break-all select-all whitespace-pre-wrap">
                {slug}
              </pre>
            ) : (
              <div className="h-[100px] flex items-center justify-center text-center text-slate-400 text-xs">
                Compile headlines to view URL slugs.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
