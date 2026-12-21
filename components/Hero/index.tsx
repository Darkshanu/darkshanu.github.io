"use client";

import { motion } from "framer-motion";
import { Search, Sparkles, Cpu, Wrench, ArrowRight, Zap, Film, Smartphone, Bot } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { AnimatedText } from "@/components/Animations";
import { onlineUtilities } from "@/data/onlineUtilities";
import { APK_DOWNLOAD_URL, DEEPSEEK_TOOL_HREF, FLAGSHIP_VIDEO_TOOL_HREF, IMAGE_STUDIO_HREF } from "@/lib/siteConfig";
import { POPULAR_TOOL_SLUGS, getRecentToolSlugs, resolveToolsBySlug } from "@/lib/toolStorage";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-16 h-16 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
    </div>
  ),
});

export default function Hero() {
  const [searchVal, setSearchVal] = useState("");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);

  useEffect(() => {
    setRecentSlugs(getRecentToolSlugs());
  }, []);

  const quickTools = resolveToolsBySlug(
    recentSlugs.length > 0 ? recentSlugs : POPULAR_TOOL_SLUGS.slice(0, 6)
  );

  const instantMatches =
    searchVal.trim() === ""
      ? []
      : onlineUtilities
          .filter(
            (t) =>
              t.name.toLowerCase().includes(searchVal.toLowerCase()) ||
              t.category.toLowerCase().includes(searchVal.toLowerCase()) ||
              t.description.toLowerCase().includes(searchVal.toLowerCase())
          )
          .slice(0, 5);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVal.trim()) {
      window.dispatchEvent(new CustomEvent("toolnova:open-search"));
      return;
    }
    window.dispatchEvent(
      new CustomEvent("toolnova:filter-tools", { detail: searchVal.trim() })
    );
    const el = document.getElementById("playground");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative min-h-[85vh] lg:min-h-screen flex items-center overflow-hidden pt-20 sm:pt-24 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Hero Left Content */}
        <div className="lg:col-span-7 flex flex-col gap-5 sm:gap-6">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-cyan-500/20 w-fit"
          >
            <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 dark:text-cyan-300">
              DeepSeek R1 &amp; Qwen · Free AI Video &amp; Image Studio · Zero Login
            </span>
          </motion.div>

          <div className="space-y-3 sm:space-y-4">
            <AnimatedText
              text="Create AI Videos & Run DeepSeek — Free"
              className="text-3xl sm:text-5xl md:text-6xl font-extrabold leading-[1.08] tracking-tight gradient-text"
              delay={0.1}
            />
            <motion.p
              className="text-sm sm:text-base opacity-75 max-w-xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              Use DeepSeek R1/V3 &amp; Qwen 2.5 Coder with zero login, generate 1-prompt Seedance-style Reels &amp; no-watermark AI images, plus Android APK &amp; 30 browser utilities.
            </motion.p>
          </div>

          {/* Flagship Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Link
              href="/studio/"
              className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-cyan-500 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-lg shadow-blue-500/20 transition-all"
              data-hoverable
            >
              <Bot className="w-4 h-4" />
              AI Agent
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={FLAGSHIP_VIDEO_TOOL_HREF}
              className="px-5 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-cyan-500 to-emerald-500 hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center gap-2 shadow-lg shadow-cyan-500/20 transition-all"
              data-hoverable
            >
              <Film className="w-4 h-4" />
              AI Video Studio
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={DEEPSEEK_TOOL_HREF}
              className="px-5 py-3.5 rounded-2xl glass border border-cyan-500/35 hover:border-cyan-400 text-cyan-200 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all"
              data-hoverable
            >
              <Bot className="w-4 h-4" />
              DeepSeek R1 / Qwen
            </Link>
            <Link
              href={IMAGE_STUDIO_HREF}
              className="px-4 py-3.5 rounded-2xl glass border border-fuchsia-500/30 hover:border-fuchsia-400 text-fuchsia-200 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all"
              data-hoverable
            >
              <Sparkles className="w-4 h-4" />
              AI Image Studio
            </Link>
            <a
              href={APK_DOWNLOAD_URL}
              className="px-4 py-3.5 rounded-2xl glass border border-emerald-500/30 hover:border-emerald-400/60 text-emerald-300 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all"
              data-hoverable
            >
              <Smartphone className="w-4 h-4" />
              Android APK
            </a>
          </div>

          {/* Quick Search bar with live results */}
          <motion.form
            onSubmit={handleSearch}
            className="relative max-w-lg mt-1 z-20"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            <div className="relative group/search">
              <Search className="absolute left-4 sm:left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
              <input
                type="text"
                placeholder="Search 30 pro tools... (DeepSeek, Qwen, Video, Image, PDF)"
                className="w-full pl-12 sm:pl-14 pr-24 py-4 sm:py-5 rounded-2xl glass border border-blue-500/15 bg-transparent text-[var(--color-text-primary)] placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 text-base sm:text-sm transition-all"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                data-hoverable
              />
              <button
                type="submit"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 px-3.5 sm:px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                data-hoverable
              >
                Find <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Live Instant Dropdown on Typing */}
            {instantMatches.length > 0 && (
              <div className="absolute left-0 right-0 mt-2 rounded-2xl glass-strong border border-blue-500/20 shadow-2xl p-2 space-y-1 bg-[var(--color-bg-secondary)]/95 backdrop-blur-xl">
                {instantMatches.map((tool) => (
                  <Link
                    key={tool.id}
                    href={`/tools/${tool.categorySlug}/${tool.slug}`}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-blue-500/10 transition-colors"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-sm font-bold truncate">{tool.name}</p>
                      <p className="text-xs text-slate-400 truncate">{tool.description}</p>
                    </div>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 flex-shrink-0">
                      Open
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </motion.form>

          {/* 1-Tap Quick Launch Strip (Super easy on phones) */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-500">
              <Zap className="w-3.5 h-3.5" />
              <span>{recentSlugs.length > 0 ? "Continue Recent" : "1-Tap Quick Tools"}</span>
            </div>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
              {quickTools.map((tool) => (
                <Link
                  key={tool.id}
                  href={`/tools/${tool.categorySlug}/${tool.slug}`}
                  className="flex-shrink-0 px-3.5 py-2.5 rounded-xl glass border border-blue-500/15 hover:border-blue-500/40 text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-all"
                >
                  <span>{tool.name}</span>
                  <ArrowRight className="w-3 h-3 text-blue-500" />
                </Link>
              ))}
            </div>
          </div>

          {/* Stat Badges */}
          <motion.div
            className="flex flex-wrap gap-3 mt-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <a href="#playground" className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold border border-blue-500/10 transition-all" data-hoverable>
              <Wrench className="w-4 h-4 text-blue-500" />
              Open 30 Pro Sandboxes
            </a>
            <a href="#ai-directory" className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-black/5 dark:hover:bg-white/10 text-xs font-semibold border border-blue-500/10 transition-all" data-hoverable>
              <Cpu className="w-4 h-4 text-indigo-500" />
              Browse AI Directory
            </a>
          </motion.div>
        </div>

        {/* Hero Right Visual Column (3D Centerpiece) */}
        <motion.div
          className="lg:col-span-5 hidden lg:flex items-center justify-center relative h-[500px]"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroScene />
        </motion.div>
      </div>
    </section>
  );
}
