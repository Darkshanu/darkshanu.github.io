"use client";

import React, { useMemo, useState } from "react";
import { Download, Copy, Check, RefreshCw } from "lucide-react";

const THEMES = {
  "cyber-dark": { bg: "#060814", glow: "#6366f1", fg: "#f8fafc", accent: "#22d3ee" },
  "neon-acid": { bg: "#050505", glow: "#22c55e", fg: "#fafafa", accent: "#a3e635" },
  "luxury-gold": { bg: "#0b0907", glow: "#b45309", fg: "#fef3c7", accent: "#f59e0b" },
  "editorial-light": { bg: "#f8fafc", glow: "#cbd5e1", fg: "#0f172a", accent: "#2563eb" },
} as const;

type ThemeKey = keyof typeof THEMES;
type StyleKey = "slam-reveal" | "wave-stagger" | "blur-focus" | "type-wipe";

function escapeXml(str: string) {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function KineticSvgTool() {
  const [textInput, setTextInput] = useState("ZERO CONFIG.\nRK4 PHYSICS.\nSHIP MOTION.");
  const [theme, setTheme] = useState<ThemeKey>("cyber-dark");
  const [style, setStyle] = useState<StyleKey>("slam-reveal");
  const [bpm, setBpm] = useState(128);
  const [replay, setReplay] = useState(0);
  const [copied, setCopied] = useState(false);

  const svgCode = useMemo(() => {
    const lines = textInput
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const activeLines = lines.length > 0 ? lines : ["MOTION STUDIO"];
    const p = THEMES[theme];
    const width = 960;
    const height = 540;
    const beatS = 60 / Math.max(40, bpm);
    const staggerS = Number((beatS / 2).toFixed(3));
    const fontSize = Math.max(30, Math.min(72, Math.floor(height / (activeLines.length * 1.9))));
    const lineHeight = fontSize * 1.24;
    const startY = (height - lineHeight * activeLines.length) / 2 + fontSize * 0.82;

    const animMap: Record<StyleKey, string> = {
      "slam-reveal": `@keyframes mgKinetic { 0%{opacity:0;transform:translateY(36px) scale(1.16)} 70%{opacity:1;transform:translateY(-4px) scale(0.98)} 100%{opacity:1;transform:translateY(0) scale(1)} }`,
      "wave-stagger": `@keyframes mgKinetic { 0%{opacity:0;transform:translateY(28px) skewY(4deg)} 65%{opacity:1;transform:translateY(-3px) skewY(-1deg)} 100%{opacity:1;transform:translateY(0) skewY(0)} }`,
      "blur-focus": `@keyframes mgKinetic { 0%{opacity:0;filter:blur(12px);transform:scale(0.94)} 100%{opacity:1;filter:blur(0);transform:scale(1)} }`,
      "type-wipe": `@keyframes mgKinetic { 0%{opacity:0;letter-spacing:0.25em;transform:translateX(-24px)} 100%{opacity:1;letter-spacing:-0.02em;transform:translateX(0)} }`,
    };

    const texts = activeLines
      .map((line, i) => {
        const y = (startY + i * lineHeight).toFixed(1);
        const fill = i === activeLines.length - 1 ? p.accent : p.fg;
        return `  <text class="mg-line mg-l${i}" x="50%" y="${y}" text-anchor="middle" fill="${fill}">${escapeXml(line)}</text>`;
      })
      .join("\n");

    const delays = activeLines
      .map((_, i) => `.mg-l${i}{animation-delay:${(i * staggerS).toFixed(3)}s}`)
      .join(" ");

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <radialGradient id="mgGlow" cx="50%" cy="45%" r="55%">
      <stop offset="0%" stop-color="${p.glow}" stop-opacity="0.38" />
      <stop offset="100%" stop-color="${p.bg}" stop-opacity="0" />
    </radialGradient>
    <style>
      .mg-line { font-family: Inter, system-ui, sans-serif; font-size: ${fontSize}px; font-weight: 800; letter-spacing: -0.02em; opacity: 0; transform-box: fill-box; transform-origin: center; animation: mgKinetic ${(beatS * 0.9).toFixed(3)}s cubic-bezier(0.16,1,0.3,1) forwards; }
      ${delays}
      ${animMap[style]}
      @media (prefers-reduced-motion: reduce) { .mg-line { animation: none !important; opacity: 1 !important; transform: none !important; filter: none !important; } }
    </style>
  </defs>
  <rect width="${width}" height="${height}" fill="${p.bg}" />
  <rect width="${width}" height="${height}" fill="url(#mgGlow)" />
${texts}
</svg>`;
  }, [textInput, theme, style, bpm]);

  const downloadSvg = () => {
    const blob = new Blob([svgCode], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kinetic-title.svg";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <label className="block text-xs font-semibold opacity-75">
            Kinetic Title Lines (one per line)
          </label>
          <textarea
            rows={4}
            value={textInput}
            onChange={(e) => {
              setTextInput(e.target.value);
              setReplay((r) => r + 1);
            }}
            className="w-full rounded-2xl bg-black/40 border border-white/10 p-3.5 text-sm text-white focus:outline-none focus:border-blue-500"
          />
          <div className="grid grid-cols-3 gap-2">
            <select
              value={theme}
              onChange={(e) => {
                setTheme(e.target.value as ThemeKey);
                setReplay((r) => r + 1);
              }}
              className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
            >
              {Object.keys(THEMES).map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              value={style}
              onChange={(e) => {
                setStyle(e.target.value as StyleKey);
                setReplay((r) => r + 1);
              }}
              className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
            >
              <option value="slam-reveal">slam-reveal</option>
              <option value="wave-stagger">wave-stagger</option>
              <option value="blur-focus">blur-focus</option>
              <option value="type-wipe">type-wipe</option>
            </select>
            <input
              type="number"
              min={60}
              max={200}
              value={bpm}
              onChange={(e) => {
                setBpm(Number(e.target.value) || 120);
                setReplay((r) => r + 1);
              }}
              className="rounded-xl bg-black/50 border border-white/10 p-2.5 text-xs text-white"
              title="BPM"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={() => setReplay((r) => r + 1)}
              className="px-3.5 py-2 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Replay
            </button>
            <button
              onClick={downloadSvg}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Download .SVG
            </button>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(svgCode);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="px-3.5 py-2 rounded-xl glass text-xs font-semibold flex items-center gap-1.5 hover:bg-white/10"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied SVG" : "Copy SVG"}
            </button>
          </div>
        </div>

        <div className="glass rounded-2xl border border-white/10 p-3 overflow-hidden">
          <div className="text-[11px] font-semibold opacity-60 mb-2">Live 60fps SVG Preview</div>
          <div
            key={replay}
            className="rounded-xl overflow-hidden border border-white/5 [&>svg]:w-full [&>svg]:h-auto"
            dangerouslySetInnerHTML={{ __html: svgCode }}
          />
        </div>
      </div>
    </div>
  );
}
