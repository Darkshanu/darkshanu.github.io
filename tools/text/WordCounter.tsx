"use client";

import { useState } from "react";
import { Sparkles, Trash2 } from "lucide-react";

export default function WordCounter() {
  const [text, setText] = useState("");

  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const charCount = text.length;
  const lineCount = text === "" ? 0 : text.split("\n").length;
  const sentenceCount = text.trim() === "" ? 0 : text.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
  const readingTime = Math.ceil(wordCount / 225); // Average words per minute reading rate

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Word & Character Counter</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Analyze text metrics, paragraphs, lines, and approximate reading times instantly.
          </p>
        </div>
        <button
          onClick={() => setText("")}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/20 text-xs text-red-500 hover:bg-red-500/5 transition-colors"
          data-hoverable
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear Editor
        </button>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Editor Box */}
        <div className="md:col-span-3">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={10}
            placeholder="Type or paste your text content here to start calculating..."
            className="w-full px-5 py-4 rounded-3xl glass border border-blue-500/10 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/5 resize-none leading-relaxed"
            data-hoverable
          />
        </div>

        {/* Stats Metrics Columns */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Real-time Metrics
            </h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{wordCount}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Words</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{charCount}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Chars</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{sentenceCount}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Sentences</p>
              </div>
              <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/10 text-center">
                <p className="text-2xl font-bold font-mono text-blue-600 dark:text-blue-400">{lineCount}</p>
                <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1">Lines</p>
              </div>
            </div>
          </div>

          <div className="border-t border-blue-500/5 pt-4 text-center">
            <span className="text-[10px] text-slate-400 font-medium">Estimated Reading Time: </span>
            <span className="text-xs font-bold text-blue-600 dark:text-blue-400">{readingTime} {readingTime === 1 ? "minute" : "minutes"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
