"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Sparkles,
  Play,
  Smartphone,
  Download,
  Wand2,
  Captions,
  Film,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import {
  ANDROID_RELEASES_URL,
  APK_DOWNLOAD_URL,
  FLAGSHIP_VIDEO_TOOL_HREF,
} from "@/lib/siteConfig";

const STARTER_IDEAS = [
  "3 AI tools that save 10 hours every week",
  "Cyberpunk samurai walking in neon rain at night",
  "How blockchain gas fees work in 30 seconds",
  "5 morning habits for deep focus in Hindi",
];

export default function FeaturedVideoSpotlight() {
  const router = useRouter();
  const [prompt, setPrompt] = useState(STARTER_IDEAS[0]);
  const [format, setFormat] = useState<"reels-shorts" | "explainer" | "promo">("reels-shorts");

  const launchStudio = (customPrompt?: string) => {
    const q = (customPrompt ?? prompt).trim() || STARTER_IDEAS[0];
    const params = new URLSearchParams({
      prompt: q,
      format,
      autogen: "1",
    });
    router.push(`${FLAGSHIP_VIDEO_TOOL_HREF}?${params.toString()}`);
  };

  return (
    <section
      id="featured-video-studio"
      className="py-10 sm:py-16 relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        <div className="glass-strong rounded-3xl border border-cyan-500/25 bg-gradient-to-br from-blue-950/40 via-slate-950/60 to-cyan-950/30 p-6 sm:p-10 shadow-2xl">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            {/* Left: Interactive 1-Prompt Launcher */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                <Film className="w-3.5 h-3.5" />
                <span>#1 Flagship Tool · Zero Login · Zero Watermark</span>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
                  1-Prompt{" "}
                  <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
                    AI Video &amp; Cinema Studio
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-2xl">
                  Bas ek line likho aur button dabao — hamara free AI Director khud multi-shot script,
                  Seedance/Donghua scene visuals, karaoke captions aur synth audio ke saath video export
                  kar deta hai.
                </p>
              </div>

              {/* Instant Launcher Box */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        launchStudio();
                      }
                    }}
                    placeholder="Koi bhi topic ya kahani likho (English / Hinglish)..."
                    className="flex-1 rounded-2xl bg-black/55 border border-white/15 px-4 py-3.5 text-sm text-white placeholder:text-white/40 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    type="button"
                    onClick={() => launchStudio()}
                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 flex-shrink-0"
                  >
                    <Wand2 className="w-4 h-4" />
                    Create Video Free
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-white/50 font-semibold">Format:</span>
                  {([
                    ["reels-shorts", "9:16 Reels / Shorts"],
                    ["explainer", "16:9 YouTube"],
                    ["promo", "1:1 Square"],
                  ] as const).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setFormat(val)}
                      className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                        format === val
                          ? "bg-cyan-500 text-slate-950"
                          : "glass text-white/75 hover:text-white"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold text-white/45">Quick Start:</span>
                  {STARTER_IDEAS.map((idea) => (
                    <button
                      key={idea}
                      type="button"
                      onClick={() => launchStudio(idea)}
                      className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 hover:bg-cyan-500/20 border border-white/10 text-cyan-200 transition-colors"
                    >
                      {idea}
                    </button>
                  ))}
                </div>
              </div>

              {/* 3 Easy Steps */}
              <div className="grid sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> 1. Write 1 Prompt
                  </div>
                  <p className="text-[11px] text-slate-400">
                    English ya Hinglish me koi bhi topic type karo — zero signup.
                  </p>
                </div>
                <div className="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                    <Captions className="w-3.5 h-3.5" /> 2. Auto Scenes &amp; Captions
                  </div>
                  <p className="text-[11px] text-slate-400">
                    AI scenes, Ken Burns camera motion aur karaoke captions khud bante hain.
                  </p>
                </div>
                <div className="rounded-2xl bg-black/35 border border-white/10 p-3.5 space-y-1">
                  <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                    <Play className="w-3.5 h-3.5" /> 3. Export .WebM &amp; .SRT
                  </div>
                  <p className="text-[11px] text-slate-400">
                    30fps video aur subtitles bina watermark ke 1 click me save karein.
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Android APK Download + Easy App Install Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-black/55 border border-white/15 p-6 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-slate-950 shadow-lg">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white">
                        Android App (.APK)
                      </h3>
                      <p className="text-[11px] text-emerald-400 font-semibold">
                        Easy One-Tap Mobile Video Studio
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/25">
                    FREE · ANDROID 7+
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Phone par direct use karne ke liye lightweight Android APK install karein — full
                  screen AI Video Studio, gallery photo upload aur sidhe Downloads folder me{" "}
                  <code className="text-cyan-300">.webm</code> /{" "}
                  <code className="text-cyan-300">.srt</code> video save support ke saath.
                </p>

                <div className="space-y-2.5">
                  <a
                    href={APK_DOWNLOAD_URL}
                    className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:brightness-110 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Download Free Android APK
                  </a>

                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={FLAGSHIP_VIDEO_TOOL_HREF}
                      className="py-2.5 px-3 rounded-xl glass border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                    >
                      Open in Browser <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <a
                      href={ANDROID_RELEASES_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl glass border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5"
                    >
                      APK Releases <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>

                <div className="rounded-xl bg-white/5 border border-white/10 p-3 text-[11px] text-slate-400 leading-relaxed">
                  <strong className="text-slate-200">Quick Tip:</strong> Chrome me{" "}
                  <span className="text-cyan-300 font-semibold">⋮ Menu → Add to Home screen / Install app</span>{" "}
                  se bhi aap bina APK file ke 1-tap PWA app install kar sakte hain.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
