"use client";

import { useState } from "react";
import { Copy, Check, RefreshCw } from "lucide-react";

export default function LoremIpsum() {
  const [paras, setParas] = useState(3);
  const [output, setOutput] = useState("");
  const [copied, setCopied] = useState(false);

  const generateLorem = () => {
    const list = [
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Proin gravida nibh vel velit auctor aliquet. Aenean sollicitudin, lorem quis bibendum auctor, nisi elit consequat ipsum, nec sagittis sem nibh id elit.",
      "Duis sed odio sit amet nibh vulputate cursus a sit amet mauris. Morbi accumsan ipsum velit. Nam nec tellus a odio tincidunt auctor a ornare odio. Sed non mauris vitae erat consequat auctor eu in elit. Class aptent taciti sociosqu ad litora torquent per conubia nostra.",
      "Nullam ac urna eu felis dapibus condimentum sit amet a augue. Sed non neque elit. Sed ut imperdiet nisi. Proin condimentum gravida nibh vel velit auctor aliquet. Nunc pretium ante dictum cursus. Curabitur sed erat ac magna congue dictum.",
      "Aenean auctor wisi et urna. Aliquam erat volutpat. Duis ac turpis. Integer rutrum ante eu lacus. Vestibulum libero nisl, porta vel, scelerisque eget, malesuada at, neque. Vivamus eget nibh. Etiam cursus leo vel metus."
    ];
    
    const count = Math.min(paras, list.length);
    setOutput(list.slice(0, count).join("\n\n"));
  };

  // Initial trigger
  if (output === "") {
    generateLorem();
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Lorem Ipsum Generator</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Generate customized paragraphs of standard dummy Lorem Ipsum text for layout design layouts.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Editor Box */}
        <div className="md:col-span-3">
          <textarea
            value={output}
            readOnly
            rows={10}
            className="w-full px-5 py-4 rounded-3xl glass border border-blue-500/10 text-sm focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            data-hoverable
          />
        </div>

        {/* Adjusters panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between h-full">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600">Generator Scope</h4>
            
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400">Paragraph Count ({paras})</span>
              <input
                type="range"
                min="1"
                max="5"
                value={paras}
                onChange={(e) => setParas(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
            </div>
            
            <button
              onClick={generateLorem}
              className="w-full py-2.5 rounded-xl border border-blue-500/20 text-xs font-bold hover:bg-blue-500/5 transition-colors flex items-center justify-center gap-1.5"
              data-hoverable
            >
              <RefreshCw className="w-3.5 h-3.5" /> Re-Generate
            </button>
          </div>

          <button
            onClick={handleCopy}
            disabled={!output}
            className="w-full py-3.5 mt-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300"
            data-hoverable
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy Dummy Text
          </button>
        </div>
      </div>
    </div>
  );
}
