"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function UrlEncoderDecoder() {
  const [text, setText] = useState("https://toolnova.net/search?query=hello world&category=dev");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleAction = (mode: "encode" | "decode") => {
    try {
      if (mode === "encode") {
        setResult(encodeURIComponent(text));
      } else {
        setResult(decodeURIComponent(text));
      }
    } catch {
      setResult("Error processing URI characters.");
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
        <h2 className="text-xl font-bold">URL Encoder / Decoder</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Encode or decode query string characters to construct compliant web URL parameters.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Input String URI</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              placeholder="Paste URL link or query keys..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => handleAction("encode")}
              className="flex-1 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs"
              data-hoverable
            >
              Encode URL
            </button>
            <button
              onClick={() => handleAction("decode")}
              className="flex-1 py-3 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              Decode URL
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
                Process URL values to view query outputs.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
