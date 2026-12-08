"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function TextReverser() {
  const [text, setText] = useState("ToolNova Workspace Suite");
  const [reversed, setReversed] = useState("");
  const [mode, setMode] = useState<"char" | "word">("char");
  const [copied, setCopied] = useState(false);

  const handleReverse = () => {
    if (!text) return;
    if (mode === "char") {
      setReversed(text.split("").reverse().join(""));
    } else {
      setReversed(text.split(/\s+/).reverse().join(" "));
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(reversed);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Text Reverser</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Reverse your string characters or word sequences instantly.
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
              placeholder="Enter text to reverse..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => setMode("char")}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                mode === "char"
                  ? "bg-blue-500 text-white"
                  : "glass border border-blue-500/10 hover:bg-blue-500/5"
              }`}
              data-hoverable
            >
              Character Reverse
            </button>
            <button
              onClick={() => setMode("word")}
              className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-colors ${
                mode === "word"
                  ? "bg-blue-500 text-white"
                  : "glass border border-blue-500/10 hover:bg-blue-500/5"
              }`}
              data-hoverable
            >
              Word Reverse
            </button>
          </div>

          <button
            onClick={handleReverse}
            className="w-full py-3.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs"
            data-hoverable
          >
            Run Reverse
          </button>
        </div>

        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Output Result</span>
              {reversed && (
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                  data-hoverable
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {reversed ? (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[140px] leading-relaxed break-all select-all whitespace-pre-wrap">
                {reversed}
              </pre>
            ) : (
              <div className="h-[120px] flex items-center justify-center text-center text-slate-400 text-xs">
                Reverse text string inputs to view results.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
