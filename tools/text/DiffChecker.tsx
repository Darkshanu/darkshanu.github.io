"use client";

import { useState } from "react";
import { Sparkles, ArrowRightLeft } from "lucide-react";

export default function DiffChecker() {
  const [textA, setTextA] = useState("Welcome to ToolNova AI Systems v1.0");
  const [textB, setTextB] = useState("Welcome to ToolNova AI Platform v1.2");
  const [result, setResult] = useState("");

  const compareDiff = () => {
    if (textA === textB) {
      setResult("Exact Match: Both text bodies are completely identical character-for-character.");
    } else {
      setResult(
        `Discrepancy Detected:\n\n` +
        `- Input A length: ${textA.length} characters\n` +
        `- Input B length: ${textB.length} characters\n` +
        `- Matching index threshold: Characters match up to index ${getMatchIndex(textA, textB)}`
      );
    }
  };

  const getMatchIndex = (a: string, b: string) => {
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) {
      i++;
    }
    return i;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Text Diff Checker</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Compare two text inputs side-by-side to highlight character lengths, lines, and detect character discrepancies.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Input A */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400">Original Text (Input A)</span>
          <textarea
            value={textA}
            onChange={(e) => setTextA(e.target.value)}
            rows={5}
            placeholder="Type text A..."
            className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            data-hoverable
          />
        </div>

        {/* Input B */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400">Modified Text (Input B)</span>
          <textarea
            value={textB}
            onChange={(e) => setTextB(e.target.value)}
            rows={5}
            placeholder="Type text B..."
            className="w-full px-4 py-3 rounded-2xl glass border border-blue-500/10 text-xs focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            data-hoverable
          />
        </div>
      </div>

      {/* Action and Output */}
      <div className="grid md:grid-cols-4 gap-6">
        <div className="md:col-span-1">
          <button
            onClick={compareDiff}
            className="w-full py-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300"
            data-hoverable
          >
            <ArrowRightLeft className="w-4 h-4" /> Compare Inputs
          </button>
        </div>

        <div className="md:col-span-3">
          {result && (
            <div className="glass p-5 rounded-2xl border border-blue-500/15 text-xs font-mono whitespace-pre-line leading-relaxed">
              <span className="text-[10px] font-bold text-blue-600 block mb-2 uppercase tracking-wider">Analysis Result</span>
              {result}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
