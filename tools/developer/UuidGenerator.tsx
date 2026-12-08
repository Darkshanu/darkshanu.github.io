"use client";

import { useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

export default function UuidGenerator() {
  const [count, setCount] = useState(3);
  const [uuids, setUuids] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const generateUuids = () => {
    const list = [];
    for (let i = 0; i < count; i++) {
      list.push(crypto.randomUUID());
    }
    setUuids(list);
  };

  // Initial trigger
  if (uuids.length === 0) {
    generateUuids();
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(uuids.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">UUID v4 Generator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate multiple cryptographically secure RFC4122 Version 4 UUIDs instantly in-browser.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Output Panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/10 flex flex-col justify-between min-h-[220px]">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Generated UUIDs</span>
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 select-all space-y-1.5 max-h-[140px] overflow-y-auto">
              {uuids.map((id, index) => (
                <div key={index}>{id}</div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button
              onClick={generateUuids}
              className="flex-1 py-3 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow"
              data-hoverable
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-Generate Batch
            </button>
            <button
              onClick={handleCopy}
              className="px-4 rounded-xl border border-blue-500/20 hover:bg-blue-500/5 text-xs font-bold"
              data-hoverable
            >
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Configurations Box */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-center">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Batch Count Size</span>
              <span>{count} UUIDs</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
