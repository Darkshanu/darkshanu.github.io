"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function RemoveSpaces() {
  const [text, setText] = useState("   ToolNova    Workspace    Suite   ");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const cleanSpaces = (type: "trim" | "collapse" | "all") => {
    if (!text) return;
    if (type === "trim") {
      setResult(text.trim());
    } else if (type === "collapse") {
      setResult(text.trim().replace(/\s+/g, " "));
    } else if (type === "all") {
      setResult(text.replace(/\s+/g, ""));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Remove Extra Spaces</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Clean spacing: trim edges, collapse duplicate spaces, or remove all whitespaces.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Input String Text</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="Enter text here..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => cleanSpaces("trim")}
              className="py-2.5 rounded-xl text-xs font-bold glass border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
              data-hoverable
            >
              Trim Edges
            </button>
            <button
              onClick={() => cleanSpaces("collapse")}
              className="py-2.5 rounded-xl text-xs font-bold glass border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
              data-hoverable
            >
              Collapse Spaces
            </button>
            <button
              onClick={() => cleanSpaces("all")}
              className="py-2.5 rounded-xl text-xs font-bold glass border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
              data-hoverable
            >
              Strip All
            </button>
          </div>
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
                Clean text spacing parameters to view results.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
