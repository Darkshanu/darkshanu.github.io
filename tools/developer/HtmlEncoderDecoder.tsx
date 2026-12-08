"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function HtmlEncoderDecoder() {
  const [text, setText] = useState("<div>ToolNova & Workspace</div>");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAction = (mode: "encode" | "decode") => {
    if (!text) return;
    if (mode === "encode") {
      // Encode html tags to entities
      setResult(
        text
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;")
          .replace(/'/g, "&#039;")
      );
    } else {
      // Decode entities to html tags
      const div = document.createElement("div");
      div.innerHTML = text;
      setResult(div.innerText || div.textContent || "");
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
        <h2 className="text-xl font-bold">HTML Entity Encoder / Decoder</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Translate raw HTML code structures into secure entity text blocks, or decode entities back into standard markup code.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">HTML Code String</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="E.g. <div>Sample Code</div>"
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs font-mono focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleAction("encode")}
              className="flex-1 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs"
              data-hoverable
            >
              Encode HTML
            </button>
            <button
              onClick={() => handleAction("decode")}
              className="flex-1 py-3 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              Decode HTML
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
                Process html string details to view entity code outputs.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
