"use client";

import { useState } from "react";
import { Copy, Check, Filter } from "lucide-react";

export default function DuplicateRemover() {
  const [text, setText] = useState("apple\nbanana\napple\norange\nbanana\ngrape");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleFilter = () => {
    if (!text.trim()) return;
    const lines = text.split("\n");
    const unique = Array.from(new Set(lines.map(l => l.trim()))).filter(l => l.length > 0);
    setResult(unique.join("\n"));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Duplicate Line Remover</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Clean list data by filtering and purging duplicate duplicate rows client-side.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Multiline List Text</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              placeholder="Paste lines of text here..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs font-mono focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <button
            onClick={handleFilter}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
            data-hoverable
          >
            <Filter className="w-3.5 h-3.5" /> Purge Duplicate Rows
          </button>
        </div>

        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Output Result</span>
              {result && (
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                  data-hoverable
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {result ? (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[140px] leading-relaxed break-all select-all whitespace-pre-wrap">
                {result}
              </pre>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-center text-slate-400 text-xs">
                Purge duplicate rows to view filtered data.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
