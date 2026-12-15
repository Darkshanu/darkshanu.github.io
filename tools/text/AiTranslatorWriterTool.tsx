"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  Trash2,
  AlertCircle,
  RefreshCw,
  FileText,
  ArrowRight,
  Wand2,
} from "lucide-react";
import { askFreeChineseAi, FREE_AI_MODELS, FreeAiModelId } from "@/lib/freeAiClient";

type WriterTaskId =
  | "hinglish-to-en"
  | "en-to-hindi"
  | "en-to-hinglish"
  | "reels-script"
  | "email-polish"
  | "summarize";

interface WriterTask {
  id: WriterTaskId;
  label: string;
  instruction: string;
}

const WRITER_TASKS: WriterTask[] = [
  {
    id: "hinglish-to-en",
    label: "Hinglish → Pro English",
    instruction:
      "Translate and rewrite the user's Hinglish or Hindi input into fluent, natural, grammatically crisp English.",
  },
  {
    id: "en-to-hindi",
    label: "English → Pure Hindi",
    instruction:
      "Translate the user's text into clear, natural Hindi written in Devanagari script.",
  },
  {
    id: "en-to-hinglish",
    label: "English → Hinglish",
    instruction:
      "Rewrite or translate the text into relatable everyday Hinglish (Roman Hindi mixed naturally with English).",
  },
  {
    id: "reels-script",
    label: "Viral Reels / Shorts Script",
    instruction:
      "Turn the user's topic into a high-retention 30-second Instagram Reel / YouTube Shorts script with a scroll-stopping hook, 3 crisp scenes, and CTA.",
  },
  {
    id: "email-polish",
    label: "Grammar & Email Polish",
    instruction:
      "Fix grammar, spelling, and flow while crafting a clear, polite, confident message or email.",
  },
  {
    id: "summarize",
    label: "Summarize into Bullets",
    instruction:
      "Summarize the text into sharp, easy-to-scan key takeaways and action items.",
  },
];

const TONES = ["Professional", "Casual & Friendly", "Viral Creator", "Concise"];

const SAMPLES = [
  "Bhai aaj mera new AI tool launch ho gaya hai website par, bina login ke free me DeepSeek aur image generation chalta hai, ek mast announcement post likh do.",
  "Please let me know if you need any further clarification regarding the deployment timeline for our mobile APK release.",
  "How DeepSeek R1 reasoning models save developers hours of debugging every week.",
];

export default function AiTranslatorWriterTool() {
  const [taskId, setTaskId] = useState<WriterTaskId>("hinglish-to-en");
  const [tone, setTone] = useState<string>(TONES[1]);
  const [model, setModel] = useState<FreeAiModelId>("deepseek");
  const [input, setInput] = useState<string>(SAMPLES[0]);
  const [output, setOutput] = useState<string>("");
  const [usedModelLabel, setUsedModelLabel] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const activeTask =
    WRITER_TASKS.find((t) => t.id === taskId) || WRITER_TASKS[0];

  const handleGenerate = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setLoading(true);
    setError(null);
    setCopied(false);

    try {
      const res = await askFreeChineseAi({
        model,
        messages: [
          {
            role: "system",
            content: `${activeTask.instruction} Requested tone: ${tone}. Output clean, ready-to-use text without unnecessary filler.`,
          },
          { role: "user", content: trimmed },
        ],
        temperature: 0.6,
        timeoutMs: 45000,
      });

      setOutput(res.answer);
      const label =
        FREE_AI_MODELS.find((m) => m.id === res.modelUsed)?.label ||
        res.modelUsed;
      setUsedModelLabel(
        res.usedFallback ? `${label} (Auto Fallback)` : label
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Writer AI is temporarily busy. Please try again in a few seconds."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!output) return;
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600/30 to-cyan-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <span>AI Hinglish &amp; Multilingual Writer</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                DeepSeek V3 · Free
              </span>
            </div>
            <p className="text-xs opacity-65">
              Translate Hinglish, Hindi &amp; English, write Reels scripts, or polish emails instantly with zero login.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setInput("");
            setOutput("");
            setError(null);
          }}
          className="px-3 py-1.5 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {/* Mode Grid */}
      <div className="space-y-2">
        <div className="text-xs font-semibold uppercase tracking-wider opacity-60">
          Choose Conversion / Writing Mode
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {WRITER_TASKS.map((t) => {
            const active = taskId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTaskId(t.id)}
                className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border text-left flex items-center justify-between transition-all ${
                  active
                    ? "bg-emerald-500/20 border-emerald-400 text-emerald-200"
                    : "glass border-white/10 hover:bg-white/10 text-white/85"
                }`}
              >
                <span>{t.label}</span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Tone + Engine Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] uppercase tracking-wider opacity-50 mr-1">
            Tone:
          </span>
          {TONES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTone(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                tone === t
                  ? "bg-blue-500/25 border-blue-400 text-blue-200"
                  : "glass border-white/10 hover:bg-white/10 opacity-75"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="opacity-60">Model:</span>
          <select
            value={model}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setModel(e.target.value as FreeAiModelId)
            }
            className="rounded-xl bg-black/50 border border-white/15 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            {FREE_AI_MODELS.map((m) => (
              <option key={m.id} value={m.id} className="bg-slate-900">
                {m.label} ({m.badge})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Samples */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] uppercase tracking-wider opacity-50">
          Samples:
        </span>
        {SAMPLES.map((s, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setInput(s)}
            className="px-2.5 py-1 rounded-lg glass border border-white/10 text-[11px] hover:bg-white/10 text-cyan-300"
          >
            Example #{idx + 1}
          </button>
        ))}
      </div>

      {/* Input & Output */}
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold opacity-70">Your Input</div>
          <textarea
            rows={8}
            value={input}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setInput(e.target.value)
            }
            placeholder="Paste Hinglish, Hindi, or English text here..."
            className="w-full rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white placeholder:opacity-45 focus:outline-none focus:border-emerald-400"
          />
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading || !input.trim()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 disabled:opacity-50 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Writing with {model}...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate / Translate (Free)</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold opacity-70 flex items-center gap-2">
              <span>AI Output</span>
              {usedModelLabel && (
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-cyan-300 text-[10px]">
                  {usedModelLabel}
                </span>
              )}
            </span>
            {output && (
              <button
                type="button"
                onClick={handleCopy}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="min-h-[212px] rounded-2xl glass border border-white/10 p-4 text-sm leading-relaxed text-white/95 whitespace-pre-wrap">
            {output ? (
              output
            ) : (
              <span className="opacity-45 flex items-center gap-2 text-xs">
                <Sparkles className="w-4 h-4" />
                Click Generate / Translate to run DeepSeek V3 with zero login.
              </span>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <div>
            <div className="font-bold">Could not complete request</div>
            <p className="opacity-85 mt-0.5">{error}</p>
          </div>
        </div>
      )}
    </div>
  );
}
