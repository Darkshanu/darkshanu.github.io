"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  RefreshCw,
  Send,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { AgentRunResult, AgentStep, runSuperAgent } from "@/lib/superAgent";

const QUICK_MISSIONS = [
  { label: "Password + UUID", prompt: "Generate 16 char strong password and 2 UUID v4" },
  { label: "SEO Meta Pack", prompt: "Generate SEO meta tags and slug for AI tools website" },
  { label: "Make 15s Video", prompt: "ek futuristic neon city me bike race ki 15s ultra real video banao" },
  { label: "Merge / Compress PDF", prompt: "mujhe pdf merge aur image compress karna hai" },
];

export default function AgentFloatingWidget() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [steps, setSteps] = useState<AgentStep[]>([]);
  const [result, setResult] = useState<AgentRunResult | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard restriction
    }
  };

  const executePrompt = async (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim();
    if (!q || busy) return;
    setPrompt("");
    setBusy(true);
    setResult(null);

    try {
      const res = await runSuperAgent({
        prompt: q,
        onStepsUpdate: (nextSteps) => setSteps(nextSteps),
      });
      setResult(res);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40">
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] max-h-[75vh] flex flex-col rounded-3xl glass-strong border border-cyan-500/30 bg-[#070d1d]/95 backdrop-blur-2xl shadow-2xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-blue-950/60 to-cyan-950/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center text-white shadow">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">Darkshanu AI Agent</div>
                <div className="text-[10px] text-emerald-400 font-semibold">
                  Har kaam ek prompt me · 30+ tools ready
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Agent"
              className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
            {!result && !busy && (
              <div className="space-y-2.5">
                <p className="text-slate-300 leading-relaxed">
                  Koi bhi kaam bol do (Hinglish ya English) — Password/UUID/Hash, JSON, SEO Meta,
                  Code, AI Image, Video ya right tool open karna.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {QUICK_MISSIONS.map((m) => (
                    <button
                      key={m.label}
                      type="button"
                      onClick={() => void executePrompt(m.prompt)}
                      className="text-left p-2.5 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 text-[11px] font-semibold text-cyan-200 transition-colors"
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {busy && (
              <div className="space-y-1.5 rounded-2xl bg-white/[0.04] border border-white/10 p-3">
                <div className="flex items-center gap-2 text-cyan-300 font-bold">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Agent executing workflow...</span>
                </div>
                {steps.map((s) => (
                  <div key={s.id} className="flex items-center gap-2 text-[11px] text-slate-300">
                    <span className="text-cyan-400">
                      {s.status === "done" ? "✓" : s.status === "running" ? "▸" : "•"}
                    </span>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            )}

            {result && !busy && (
              <div className="space-y-2.5">
                {result.steps.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {result.steps.map((s) => (
                      <span
                        key={s.id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-[10px] font-semibold text-emerald-300"
                      >
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {s.toolName}
                      </span>
                    ))}
                  </div>
                )}

                <p className="text-slate-100 whitespace-pre-wrap leading-relaxed">
                  {result.summary}
                </p>

                {result.artifacts.map((art) => (
                  <div
                    key={art.id}
                    className="rounded-xl bg-black/50 border border-white/10 overflow-hidden"
                  >
                    <div className="px-3 py-1.5 border-b border-white/10 flex items-center justify-between text-[10px] font-bold text-cyan-300">
                      <span>{art.title}</span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(art.content, art.id)}
                        className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
                      >
                        {copiedId === art.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-2.5 text-[11px] font-mono text-cyan-100 overflow-x-auto whitespace-pre-wrap">
                      {art.content}
                    </pre>
                  </div>
                ))}

                {(result.shouldGenerateVideo || result.shouldGenerateImage) && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetPrompt =
                        result.shouldGenerateVideo?.prompt ||
                        result.shouldGenerateImage?.prompt ||
                        "";
                      const targetMode = result.shouldGenerateVideo ? "video" : "image";
                      setOpen(false);
                      router.push(
                        `/studio/?prompt=${encodeURIComponent(targetPrompt)}&mode=${targetMode}`
                      );
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center justify-center gap-1.5 shadow"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {result.shouldGenerateVideo
                        ? "Auto-Create Video in Agent Studio"
                        : "Auto-Generate Image in Agent Studio"}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                {result.suggestedTools.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Direct Matching Tools
                    </div>
                    {result.suggestedTools.map((tool) => (
                      <Link
                        key={tool.id}
                        href={tool.href}
                        onClick={() => setOpen(false)}
                        className="p-2.5 rounded-xl bg-white/5 hover:bg-blue-500/15 border border-white/10 flex items-center justify-between gap-2 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-[11px] font-bold text-white truncate">
                            {tool.name}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{tool.category}</div>
                        </div>
                        <Wrench className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="p-3 border-t border-white/10 space-y-2 bg-black/40">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void executePrompt();
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask AI Agent anything..."
                className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="submit"
                disabled={busy || !prompt.trim()}
                aria-label="Run AI Agent"
                className="w-9 h-9 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white flex items-center justify-center disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>

            <Link
              href="/studio/"
              onClick={() => setOpen(false)}
              className="w-full py-1.5 text-[11px] font-bold text-cyan-300 hover:text-cyan-200 flex items-center justify-center gap-1"
            >
              <span>Open Full-Screen AI Agent Workspace</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:brightness-110 text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-xl shadow-cyan-500/25 transition-all"
      >
        <Bot className="w-4 h-4" />
        <span>AI Agent</span>
      </button>
    </div>
  );
}
