import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Layers, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import { onlineUtilities } from "@/data/onlineUtilities";
import {
  DEEPSEEK_TOOL_HREF,
  FLAGSHIP_VIDEO_TOOL_HREF,
  GITHUB_URL,
  IMAGE_STUDIO_HREF,
  SITE_NAME,
  SITE_URL,
} from "@/lib/siteConfig";

export const metadata: Metadata = {
  title: "About",
  description: `Learn about ${SITE_NAME} — ${onlineUtilities.length} free browser-based DeepSeek AI, Video Studio, Image Generation, Motion Graphics, and Developer Tools built by @Darkshanu.`,
  alternates: { canonical: `${SITE_URL}/about/` },
  robots: { index: true, follow: true },
};

export default function AboutPage() {
  return (
    <>
      <Background />
      <Navbar />
      <main className="min-h-screen pt-28 pb-20 px-4 sm:px-6 max-w-4xl mx-auto relative z-10 space-y-8">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to {SITE_NAME}
          </Link>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-cyan-500/20 text-[11px] font-bold text-cyan-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Open-Source Studio
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            About {SITE_NAME}
          </h1>
          <p className="text-sm text-slate-400">
            Zero-login AI studios &amp; {onlineUtilities.length} browser-sandboxed utilities crafted by @Darkshanu.
          </p>
        </div>

        <article className="glass-card p-6 sm:p-8 rounded-3xl border border-white/10 space-y-6 text-sm text-slate-300 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" /> Our Mission
            </h2>
            <p>
              {SITE_NAME} makes modern AI creativity, reasoning, coding assistance, and everyday developer utilities accessible to everyone without paywalls, mandatory sign-ups, or complicated API setup.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">What You Can Do For Free</h2>
            <ul className="list-disc list-inside space-y-1.5 text-slate-300">
              <li>
                <strong>Reasoning &amp; Coding:</strong>{" "}
                <Link href={DEEPSEEK_TOOL_HREF} className="text-cyan-400 hover:underline">
                  DeepSeek R1 &amp; Qwen Coder Studio
                </Link>{" "}
                with chain-of-thought breakdown, Math/DSA help, and Hinglish explanations.
              </li>
              <li>
                <strong>1-Prompt AI Videos:</strong>{" "}
                <Link href={FLAGSHIP_VIDEO_TOOL_HREF} className="text-cyan-400 hover:underline">
                  Auto AI Video Agent &amp; Cinema Studio
                </Link>{" "}
                plus our free Android APK for generating multi-shot Reels/Shorts and .SRT captions.
              </li>
              <li>
                <strong>Watermark-Free AI Art:</strong>{" "}
                <Link href={IMAGE_STUDIO_HREF} className="text-cyan-400 hover:underline">
                  AI Image &amp; Poster Studio
                </Link>{" "}
                with Flux Photoreal, Seedream Cinema, and Donghua 3D styles.
              </li>
              <li>
                <strong>{onlineUtilities.length} Client-Side Utilities:</strong> JSON formatting, PDF merge/split, image compression, RK4 physics generators, EVM wallet auditing, and SEO generators.
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">Open Source Creator</h2>
            <p>
              Maintained by{" "}
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-400 hover:underline"
              >
                @Darkshanu on GitHub
              </a>
              , alongside open-standard MCP agent skills for motion graphics and Web3 security auditing.
            </p>
            <div className="pt-2">
              <Link
                href="/#playground"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 text-white text-xs font-bold"
              >
                Explore All {onlineUtilities.length} Tools <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </section>
        </article>
      </main>
      <Footer />
    </>
  );
}
