"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

export default function CaseConverter() {
  const [text, setText] = useState("the matrix is a computer-generated dream world built to keep us under control.");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const convertCase = (type: "upper" | "lower" | "title" | "sentence" | "camel" | "kebab" | "snake") => {
    if (type === "upper") {
      setText(text.toUpperCase());
    } else if (type === "lower") {
      setText(text.toLowerCase());
    } else if (type === "title") {
      setText(text.replace(/\b\w/g, (c) => c.toUpperCase()));
    } else if (type === "sentence") {
      const cleaned = text.toLowerCase();
      setText(cleaned.charAt(0).toUpperCase() + cleaned.slice(1));
    } else if (type === "camel") {
      const camel = text
        .toLowerCase()
        .replace(/[^a-zA-Z0-9]+(.)/g, (m, chr) => chr.toUpperCase());
      setText(camel);
    } else if (type === "kebab") {
      setText(
        text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    } else if (type === "snake") {
      setText(
        text
          .toLowerCase()
          .replace(/[^a-zA-Z0-9]+/g, "_")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Case Converter Utility</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Transform case layouts easily between UPPERCASE, lowercase, Title Case, camelCase, snake_case, and kebab-case.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Editor Box */}
        <div className="md:col-span-3 space-y-4">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            placeholder="Type or paste text content..."
            className="w-full px-5 py-4 rounded-3xl glass border border-blue-500/10 text-sm focus:outline-none focus:border-blue-500 resize-none leading-relaxed"
            data-hoverable
          />
        </div>

        {/* Adjusters panel */}
        <div className="glass p-6 rounded-3xl border border-blue-500/15 flex flex-col justify-between h-full">
          <div className="space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 mb-3">Case Formats</h4>
            <div className="grid grid-cols-2 gap-2 text-xs font-bold">
              <button
                onClick={() => convertCase("upper")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                UPPER
              </button>
              <button
                onClick={() => convertCase("lower")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                lower
              </button>
              <button
                onClick={() => convertCase("title")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                Title
              </button>
              <button
                onClick={() => convertCase("sentence")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                Sentence
              </button>
              <button
                onClick={() => convertCase("camel")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                camelCase
              </button>
              <button
                onClick={() => convertCase("kebab")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                kebab-case
              </button>
              <button
                onClick={() => convertCase("snake")}
                className="py-2.5 rounded-lg border border-blue-500/10 hover:bg-blue-500/5 transition-colors"
                data-hoverable
              >
                snake_case
              </button>
            </div>
          </div>

          <button
            onClick={handleCopy}
            disabled={!text}
            className="w-full py-3.5 mt-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition-all duration-300 disabled:opacity-40"
            data-hoverable
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} Copy Result
          </button>
        </div>
      </div>
    </div>
  );
}
