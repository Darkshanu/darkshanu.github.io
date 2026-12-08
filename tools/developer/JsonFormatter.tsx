"use client";

import { useState } from "react";
import { Braces, Copy, Check } from "lucide-react";

export default function JsonFormatter() {
  const [jsonVal, setJsonVal] = useState('{"status":"online","ping":12,"node":"ToolNova"}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const formatJson = (minify = false) => {
    try {
      if (!jsonVal.trim()) return;
      const parsed = JSON.parse(jsonVal);
      setOutput(minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, 2));
      setError("");
    } catch (e: any) {
      setError(e.message || "Invalid JSON formatting");
      setOutput("");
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
        <h2 className="text-xl font-bold">JSON Formatter & Validator</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Parse, validate, format, and minify raw JSON string inputs with inline parsing error indicators.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Editor Inputs */}
        <div className="space-y-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400">Raw JSON String Input</span>
            <textarea
              value={jsonVal}
              onChange={(e) => setJsonVal(e.target.value)}
              rows={8}
              placeholder="Paste raw JSON here..."
              className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs font-mono focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
              data-hoverable
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => formatJson(false)}
              className="py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs"
              data-hoverable
            >
              Beautify JSON
            </button>
            <button
              onClick={() => formatJson(true)}
              className="py-3 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              Minify JSON
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between min-h-[240px]">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Formatter Output</span>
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

            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/10 text-xs text-red-500 font-mono leading-relaxed">
                {error}
              </div>
            )}

            {output && (
              <pre className="p-4 rounded-xl bg-slate-950 text-slate-200 text-[10px] font-mono overflow-x-auto max-h-[160px] leading-relaxed">
                {output}
              </pre>
            )}

            {!output && !error && (
              <div className="h-[140px] flex items-center justify-center text-center text-slate-400 text-xs">
                Format your JSON string input to view compiled codes.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
