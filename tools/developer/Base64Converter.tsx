"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function Base64Converter() {
  const [input, setInput] = useState("Welcome to ToolNova Workspace");
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const encode = () => {
    try {
      setOutput(btoa(input));
    } catch {
      setOutput("Error encoding binary values.");
    }
  };

  const decode = () => {
    try {
      setOutput(atob(input));
    } catch {
      setOutput("Error: Invalid Base64 character string input.");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Base64 Encoder / Decoder</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Convert normal string texts into Base64 formats, or translate encoded inputs back into plain text.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input area */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Editor String Message</span>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={5}
              placeholder="Type content to encode or decode..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={encode}
              className="py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs"
              data-hoverable
            >
              Encode Base64
            </button>
            <button
              onClick={decode}
              className="py-3 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              Decode Base64
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Converter Output</span>
              {output && (
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                  data-hoverable
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {output && (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-xs font-mono overflow-x-auto max-h-[140px] leading-relaxed">
                {output}
              </pre>
            )}

            {!output && (
              <div className="h-[120px] flex items-center justify-center text-center text-slate-400 text-xs">
                Encode or decode your string input parameters to view output codes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
