"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Bot,
  Copy,
  Check,
  Trash2,
  AlertCircle,
  RefreshCw,
  ChevronDown,
  Braces,
  Zap,
} from "lucide-react";
import {
  askFreeChineseAi,
  FREE_AI_MODELS,
  FreeAiModelId,
} from "@/lib/freeAiClient";

type ModeId = "reasoner" | "coder" | "math" | "hinglish";

interface PresetMode {
  id: ModeId;
  label: string;
  defaultModel: FreeAiModelId;
  systemPrompt: string;
  hint: string;
}

const PRESET_MODES: PresetMode[] = [
  {
    id: "reasoner",
    label: "DeepSeek R1 Reasoning",
    defaultModel: "deepseek-reasoning",
    hint: "Deep step-by-step chain-of-thought logic & decision analysis",
    systemPrompt:
      "You are DeepSeek R1 Reasoning Studio on Darkshanu AI Studio. Think through complex problems methodically, verify edge cases, and present a clear, well-structured final answer.",
  },
  {
    id: "coder",
    label: "Qwen Code Architect",
    defaultModel: "qwen-coder",
    hint: "Production Next.js, TypeScript, Python, SQL & bug-fix architect",
    systemPrompt:
      "You are Qwen 2.5 Coder Architect on Darkshanu AI Studio. Write bug-free, strict-typed, copy-paste ready code with concise explanations and edge-case notes.",
  },
  {
    id: "math",
    label: "Math & DSA Solver",
    defaultModel: "deepseek-reasoning",
    hint: "Competitive coding, Big-O complexity, dry run & proofs",
    systemPrompt:
      "You are an expert Math and Data Structures & Algorithms tutor. Show intuition, time/space complexity, dry run on an example, and clean optimal code.",
  },
  {
    id: "hinglish",
    label: "Hinglish Explainer",
    defaultModel: "deepseek",
    hint: "Aasan Hinglish (Hindi + English) explanation with examples",
    systemPrompt:
      "You are a friendly Indian tech & knowledge mentor on Darkshanu AI Studio. Explain clearly in natural Hinglish (Roman Hindi + English technical terms) with practical examples and bullet points.",
  },
];

const SAMPLE_PROMPTS: {
  label: string;
  prompt: string;
  mode: ModeId;
  model: FreeAiModelId;
}[] = [
  {
    label: "Debug Next.js Build",
    mode: "coder",
    model: "qwen-coder",
    prompt:
      "Create a reusable TypeScript debounce hook (useDebounce) with cleanup, generics, and an example search bar component for Next.js App Router.",
  },
  {
    label: "System Design",
    mode: "reasoner",
    model: "deepseek-reasoning",
    prompt:
      "Design a zero-backend browser AI SaaS architecture that handles rate limits gracefully, caches outputs in localStorage, and ranks on Google SEO.",
  },
  {
    label: "DSA Problem",
    mode: "math",
    model: "deepseek-reasoning",
    prompt:
      "Solve 'Longest Substring Without Repeating Characters' in O(n) time using Sliding Window. Show dry run on 'abcabcbb' and TypeScript code.",
  },
  {
    label: "Explain in Hinglish",
    mode: "hinglish",
    model: "deepseek",
    prompt:
      "Explain karo ki DeepSeek R1 aur Qwen Coder itne powerful kyu hain, aur ek beginner developer inhe free me kaise use kar sakta hai?",
  },
];

export default function DeepSeekReasonerTool() {
  const [selectedModel, setSelectedModel] = useState<FreeAiModelId>(
    "deepseek-reasoning"
  );
  const [selectedMode, setSelectedMode] = useState<ModeId>("reasoner");
  const [prompt, setPrompt] = useState<string>("");
  const [thinking, setThinking] = useState<string>("");
  const [answer, setAnswer] = useState<string>("");
  const [modelUsed, setModelUsed] = useState<FreeAiModelId | null>(null);
  const [usedFallback, setUsedFallback] = useState<boolean>(false);
  const [showThinking, setShowThinking] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const activePreset =
    PRESET_MODES.find((m) => m.id === selectedMode) || PRESET_MODES[0];

  const handleSelectMode = (preset: PresetMode) => {
    setSelectedMode(preset.id);
    setSelectedModel(preset.defaultModel);
  };

  const handleRun = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const result = await askFreeChineseAi({
        model: selectedModel,
        messages: [
          { role: "system", content: activePreset.systemPrompt },
          { role: "user", content: trimmed },
        ],
        temperature: selectedMode === "coder" || selectedMode === "math" ? 0.3 : 0.65,
        timeoutMs: 60000,
      });

      setThinking(result.thinking);
      setAnswer(result.answer || "No output received. Please try again.");
      setModelUsed(result.modelUsed);
      setUsedFallback(result.usedFallback);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Free AI endpoint is busy right now. Wait 5 seconds and retry."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!answer) return;
    await navigator.clipboard.writeText(answer);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClear = () => {
    setPrompt("");
    setThinking("");
    setAnswer("");
    setModelUsed(null);
    setUsedFallback(false);
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleRun();
    }
  };

  const usedModelLabel =
    FREE_AI_MODELS.find((m) => m.id === modelUsed)?.label || modelUsed;

  return (
    <div className="space-y-6">
      {/* Top Status Banner */}
      <div className="glass rounded-2xl border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600/30 to-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <span>DeepSeek R1 &amp; Qwen Zero-Login Studio</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                100% Free
              </span>
            </div>
            <p className="text-xs opacity-65">
              No sign-up, no API key required. Auto-fallback keeps answers fast.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="px-3 py-1.5 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
        >
          <Trash2 className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Model Selector */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-cyan-400" />
          <span>1. Choose Chinese / Fast AI Model</span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {FREE_AI_MODELS.map((m) => {
            const active = selectedModel === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedModel(m.id)}
                className={`text-left p-3 rounded-2xl border transition-all ${
                  active
                    ? "bg-blue-600/20 border-cyan-400/60 shadow-lg shadow-cyan-500/10"
                    : "glass border-white/10 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-white">{m.label}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-cyan-300 font-semibold">
                    {m.badge}
                  </span>
                </div>
                <p className="text-[11px] opacity-65 mt-1 leading-snug">
                  {m.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mode Presets */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-60 flex items-center gap-1.5">
          <Braces className="w-3.5 h-3.5 text-blue-400" />
          <span>2. Select Studio Mode</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {PRESET_MODES.map((preset) => {
            const active = selectedMode === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectMode(preset)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                    : "glass border-white/10 hover:bg-white/10 text-white/80"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
        <p className="text-xs opacity-60">{activePreset.hint}</p>
      </div>

      {/* Sample Quick Prompts */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider opacity-50">
          Try Sample:
        </span>
        {SAMPLE_PROMPTS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => {
              setSelectedMode(sample.mode);
              setSelectedModel(sample.model);
              setPrompt(sample.prompt);
            }}
            className="px-2.5 py-1 rounded-lg glass border border-white/10 text-[11px] hover:bg-white/10 text-cyan-300"
          >
            {sample.label}
          </button>
        ))}
      </div>

      {/* Input Area */}
      <div className="space-y-3">
        <textarea
          rows={5}
          value={prompt}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setPrompt(e.target.value)
          }
          onKeyDown={handleKeyDown}
          placeholder="Ask DeepSeek R1 or Qwen anything — coding, debugging, DSA math, system design, or Hinglish answers... (Ctrl+Enter to run)"
          className="w-full rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white placeholder:opacity-45 focus:outline-none focus:border-cyan-400"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[11px] opacity-55">
            Tip: Press Ctrl + Enter to run immediately
          </span>
          <button
            type="button"
            onClick={handleRun}
            disabled={loading || !prompt.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-blue-600/20"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Thinking with {selectedModel}...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Ask AI (Free)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <div>
            <div className="font-bold">Request could not finish</div>
            <p className="opacity-85 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Reasoning Chain-of-Thought Panel */}
      {thinking && (
        <div className="glass rounded-2xl border border-amber-500/25 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowThinking((prev) => !prev)}
            className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-amber-300 hover:bg-white/5"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              DeepSeek &lt;think&gt; Reasoning Process ({thinking.length} chars)
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-transform ${
                showThinking ? "rotate-180" : ""
              }`}
            />
          </button>
          {showThinking && (
            <div className="px-4 pb-4 pt-1 border-t border-white/10 text-xs leading-relaxed opacity-80 whitespace-pre-wrap max-h-72 overflow-y-auto">
              {thinking}
            </div>
          )}
        </div>
      )}

      {/* Final Answer */}
      {answer && (
        <div className="glass rounded-2xl border border-white/15 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Bot className="w-4 h-4 text-cyan-400" />
              <span>AI Response</span>
              {usedModelLabel && (
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-cyan-300 border border-blue-500/30 text-[10px]">
                  {usedModelLabel}
                  {usedFallback ? " (Auto Fallback)" : ""}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Answer</span>
                </>
              )}
            </button>
          </div>
          <div className="p-4 text-sm leading-relaxed text-white/95 whitespace-pre-wrap">
            {answer}
          </div>
        </div>
      )}
    </div>
  );
}
