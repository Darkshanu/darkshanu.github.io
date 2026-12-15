"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Sparkles,
  Download,
  Wand2,
  RefreshCw,
  Copy,
  Check,
  AlertCircle,
  Palette,
  Trash2,
} from "lucide-react";
import { askFreeChineseAi } from "@/lib/freeAiClient";

interface StylePreset {
  id: string;
  label: string;
  suffix: string;
}

const STYLE_PRESETS: StylePreset[] = [
  {
    id: "flux-photoreal",
    label: "Flux Photoreal 8K",
    suffix:
      "photorealistic, ultra detailed, 8k DSLR photography, natural volumetric lighting, sharp focus",
  },
  {
    id: "seedream-cinema",
    label: "Seedream Cinema",
    suffix:
      "Seedream cinematic film still, dramatic rim light, anamorphic lens bokeh, ultra crisp colors",
  },
  {
    id: "donghua-3d",
    label: "Donghua 3D Anime",
    suffix:
      "Chinese 3D Donghua animation keyframe, unreal engine 5 aesthetic, glowing qi aura, cel-shaded detail",
  },
  {
    id: "cyberpunk-2099",
    label: "Cyberpunk 2099",
    suffix:
      "futuristic cyberpunk neon metropolis, wet rain reflections, cyan and magenta volumetric lights",
  },
  {
    id: "poster-logo",
    label: "Logo & Poster Art",
    suffix:
      "clean modern graphic poster design, vector precision, bold studio composition, high contrast",
  },
];

interface RatioOption {
  id: string;
  label: string;
  width: number;
  height: number;
}

const ASPECT_RATIOS: RatioOption[] = [
  { id: "1:1", label: "1:1 Square (1024×1024)", width: 1024, height: 1024 },
  { id: "9:16", label: "9:16 Reels / Shorts", width: 720, height: 1280 },
  { id: "16:9", label: "16:9 YouTube Thumb", width: 1280, height: 720 },
  { id: "4:5", label: "4:5 Social Post", width: 896, height: 1120 },
];

const SAMPLE_IDEAS = [
  "Ancient golden warrior standing on floating cliff above clouds at sunrise, Donghua 3D style",
  "Minimalist neon AI robot mascot badge with glowing cyan circuit visor, dark slate background",
  "Rainy Mumbai street at midnight with neon chai stall reflections, cinematic 35mm film grain",
  "Luxury matte black smartwatch floating in golden mist, studio product photography",
];

export default function AiImageStudioTool() {
  const [prompt, setPrompt] = useState<string>(SAMPLE_IDEAS[0]);
  const [styleId, setStyleId] = useState<string>(STYLE_PRESETS[2].id);
  const [ratioId, setRatioId] = useState<string>(ASPECT_RATIOS[0].id);
  const [seed, setSeed] = useState<number>(() =>
    Math.floor(100000 + Math.random() * 900000)
  );
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [enhancing, setEnhancing] = useState<boolean>(false);
  const [generating, setGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [lastUsedPrompt, setLastUsedPrompt] = useState<string>("");

  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  const activeStyle =
    STYLE_PRESETS.find((s) => s.id === styleId) || STYLE_PRESETS[0];
  const activeRatio =
    ASPECT_RATIOS.find((r) => r.id === ratioId) || ASPECT_RATIOS[0];

  const handleEnhancePrompt = async () => {
    const trimmed = prompt.trim();
    if (!trimmed || enhancing) return;
    setEnhancing(true);
    setError(null);

    try {
      const res = await askFreeChineseAi({
        model: "deepseek",
        messages: [
          {
            role: "system",
            content:
              "Rewrite user ideas (English or Hinglish) into a rich, vivid single-paragraph visual prompt in English for an AI image generator. Output ONLY the improved prompt text, no quotes or extra commentary.",
          },
          {
            role: "user",
            content: `Style target: ${activeStyle.label}\nIdea: ${trimmed}`,
          },
        ],
        temperature: 0.7,
        timeoutMs: 35000,
      });
      if (res.answer.trim()) {
        setPrompt(res.answer.trim());
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Prompt enhancement failed. You can still generate directly."
      );
    } finally {
      setEnhancing(false);
    }
  };

  const handleGenerate = async (customSeed?: number) => {
    const trimmed = prompt.trim();
    if (!trimmed || generating) return;

    const useSeed =
      typeof customSeed === "number"
        ? customSeed
        : Math.floor(100000 + Math.random() * 900000);
    setSeed(useSeed);
    setGenerating(true);
    setError(null);

    const combinedPrompt = `${trimmed}, ${activeStyle.suffix}`;
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(
      combinedPrompt
    )}?width=${activeRatio.width}&height=${activeRatio.height}&nologo=true&seed=${useSeed}`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 55000);

    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) {
        throw new Error(`Image engine returned HTTP ${res.status}`);
      }
      const blob = await res.blob();
      if (!blob.size || !blob.type.startsWith("image/")) {
        throw new Error("Received invalid image payload. Please retry.");
      }

      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
      const nextObjectUrl = URL.createObjectURL(blob);
      objectUrlRef.current = nextObjectUrl;
      setImageUrl(nextObjectUrl);
      setLastUsedPrompt(combinedPrompt);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? "Image rendering timed out. Try again or pick a smaller ratio."
          : err instanceof Error
          ? err.message
          : "Failed to generate image. Please retry.";
      setError(msg);
    } finally {
      clearTimeout(timer);
      setGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!imageUrl) return;
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `darkshanu-ai-${styleId}-${seed}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleCopyPrompt = async () => {
    const text = lastUsedPrompt || `${prompt.trim()}, ${activeStyle.suffix}`;
    await navigator.clipboard.writeText(text);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 1600);
  };

  const handleClear = () => {
    setPrompt("");
    setError(null);
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setImageUrl(null);
    setLastUsedPrompt("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass rounded-2xl border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fuchsia-600/30 to-cyan-500/20 border border-fuchsia-400/30 flex items-center justify-center text-fuchsia-300">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <span>AI Image &amp; Poster Studio</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                No Watermark · Free
              </span>
            </div>
            <p className="text-xs opacity-65">
              Generate Seedream cinema stills, Donghua 3D art, Reels covers &amp; PNG posters without login.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleClear}
          className="px-3 py-1.5 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {/* Prompt + AI Enhancer */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider opacity-60">
            Describe Image (English or Hinglish)
          </span>
          <button
            type="button"
            onClick={handleEnhancePrompt}
            disabled={enhancing || !prompt.trim()}
            className="px-3 py-1.5 rounded-xl glass border border-white/10 hover:bg-white/10 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 disabled:opacity-50"
          >
            {enhancing ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Enhancing via DeepSeek...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-3.5 h-3.5" />
                <span>Enhance Prompt with AI</span>
              </>
            )}
          </button>
        </div>

        <textarea
          rows={3}
          value={prompt}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
            setPrompt(e.target.value)
          }
          placeholder="Describe your scene, lighting, character, or poster concept..."
          className="w-full rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white placeholder:opacity-45 focus:outline-none focus:border-fuchsia-400"
        />

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider opacity-50">
            Ideas:
          </span>
          {SAMPLE_IDEAS.map((idea, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setPrompt(idea)}
              className="px-2.5 py-1 rounded-lg glass border border-white/10 text-[11px] hover:bg-white/10 text-white/80"
            >
              Preset #{i + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Style & Aspect Ratio Controls */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider opacity-60">
            Visual Style
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLE_PRESETS.map((s) => {
              const active = styleId === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyleId(s.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? "bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-200"
                      : "glass border-white/10 hover:bg-white/10 text-white/80"
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider opacity-60">
            Aspect Ratio
          </div>
          <div className="flex flex-wrap gap-2">
            {ASPECT_RATIOS.map((r) => {
              const active = ratioId === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRatioId(r.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                    active
                      ? "bg-cyan-500/20 border-cyan-400 text-cyan-200"
                      : "glass border-white/10 hover:bg-white/10 text-white/80"
                  }`}
                >
                  {r.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Generate CTA */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-xs opacity-60">
          Resolution: {activeRatio.width} × {activeRatio.height}px · Seed #{seed}
        </div>
        <button
          type="button"
          onClick={() => handleGenerate()}
          disabled={generating || !prompt.trim()}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-blue-600 hover:from-fuchsia-500 hover:to-blue-500 disabled:opacity-50 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-fuchsia-600/20"
        >
          {generating ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Rendering AI Image...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Image (Free)</span>
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-200 flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <div>
            <div className="font-bold">Generation issue</div>
            <p className="opacity-85 mt-0.5">{error}</p>
          </div>
        </div>
      )}

      {/* Preview & Download */}
      {imageUrl && (
        <div className="glass rounded-2xl border border-white/15 overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-white">
              Rendered Output ({activeStyle.label})
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopyPrompt}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
              >
                {copiedPrompt ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Prompt Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Prompt</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleGenerate()}
                disabled={generating}
                className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>New Variation</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PNG</span>
              </button>
            </div>
          </div>
          <div className="p-4 bg-black/50 flex justify-center">
            <img
              src={imageUrl}
              alt={prompt}
              className="max-h-[560px] w-auto rounded-xl border border-white/10 object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
