"use client";

import React, { useMemo, useState } from "react";
import { Cpu, Sparkles, Copy, Check } from "lucide-react";

const MODEL_PRICING = [
  { name: "Gemini Flash", inputPer1M: 0.1, outputPer1M: 0.4, context: "1M" },
  { name: "Gemini Pro", inputPer1M: 1.25, outputPer1M: 5.0, context: "2M" },
  { name: "Claude Sonnet", inputPer1M: 3.0, outputPer1M: 15.0, context: "200K" },
  { name: "GPT-4o", inputPer1M: 2.5, outputPer1M: 10.0, context: "128K" },
  { name: "Llama 3.3 70B (Groq)", inputPer1M: 0.59, outputPer1M: 0.79, context: "128K" },
];

export default function PromptTokenEstimator() {
  const [prompt, setPrompt] = useState(
    "You are a senior TypeScript & Web3 security engineer. Audit the following smart contract interaction for unlimited ERC-20 approvals, proxy risks, and gas optimizations. Return concise JSON."
  );
  const [expectedOutputTokens, setExpectedOutputTokens] = useState(600);
  const [requestsPerDay, setRequestsPerDay] = useState(100);
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const chars = prompt.length;
    const words = prompt.trim() ? prompt.trim().split(/\s+/).length : 0;
    const estTokens = Math.max(1, Math.ceil(chars / 4));
    return { chars, words, estTokens };
  }, [prompt]);

  const applyTemplate = () => {
    setPrompt(
      "Role: Principal Full-Stack Architect\nContext: Next.js 15 App Router + TypeScript\nTask: Refactor this component for static export & SEO Schema.org JSON-LD.\nConstraints: Zero external dependencies, strict types, return unified diff only."
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-cyan-400 font-semibold">
          <Cpu className="w-4 h-4" />
          <span>Client-Side LLM Token &amp; API Cost Estimator</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={applyTemplate}
            className="px-3 py-1.5 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-400" /> Load Structured Prompt
          </button>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
            className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Copied" : "Copy Prompt"}
          </button>
        </div>
      </div>

      <textarea
        rows={5}
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Paste system + user prompt here..."
        className="w-full rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white focus:outline-none focus:border-blue-500"
      />

      <div className="grid sm:grid-cols-4 gap-3">
        <div className="glass p-4 rounded-2xl border border-white/10">
          <div className="text-[10px] opacity-50 uppercase">Est. Input Tokens</div>
          <div className="text-xl font-extrabold text-cyan-400 mt-1">~{stats.estTokens}</div>
        </div>
        <div className="glass p-4 rounded-2xl border border-white/10">
          <div className="text-[10px] opacity-50 uppercase">Words / Chars</div>
          <div className="text-xl font-extrabold text-white mt-1">{stats.words} / {stats.chars}</div>
        </div>
        <label className="glass p-4 rounded-2xl border border-white/10 block">
          <div className="text-[10px] opacity-50 uppercase">Output Tokens</div>
          <input
            type="number"
            min={50}
            max={32000}
            value={expectedOutputTokens}
            onChange={(e) => setExpectedOutputTokens(Number(e.target.value) || 0)}
            className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
          />
        </label>
        <label className="glass p-4 rounded-2xl border border-white/10 block">
          <div className="text-[10px] opacity-50 uppercase">Requests / Day</div>
          <input
            type="number"
            min={1}
            max={1000000}
            value={requestsPerDay}
            onChange={(e) => setRequestsPerDay(Number(e.target.value) || 1)}
            className="w-full mt-1 bg-transparent text-lg font-bold text-white focus:outline-none"
          />
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-white/10 glass">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 text-white/60 uppercase text-[10px]">
            <tr>
              <th className="p-3.5">Model</th>
              <th className="p-3.5">Context</th>
              <th className="p-3.5">Per Request</th>
              <th className="p-3.5">Monthly ({requestsPerDay}/day)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {MODEL_PRICING.map((m) => {
              const perReq =
                (stats.estTokens / 1_000_000) * m.inputPer1M +
                (expectedOutputTokens / 1_000_000) * m.outputPer1M;
              const monthly = perReq * requestsPerDay * 30;
              return (
                <tr key={m.name} className="hover:bg-white/5">
                  <td className="p-3.5 font-bold text-white">{m.name}</td>
                  <td className="p-3.5 font-mono text-white/70">{m.context}</td>
                  <td className="p-3.5 font-mono text-cyan-400">${perReq.toFixed(6)}</td>
                  <td className="p-3.5 font-mono text-emerald-400">${monthly.toFixed(2)}/mo</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
