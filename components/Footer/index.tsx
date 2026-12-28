"use client";

import Link from "next/link";
import { Layers, Mail } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";

// Inline SVG components to ensure lucide-react compatibility
const GithubIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const TwitterIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail("");
      setTimeout(() => setSubscribed(false), 3000);
    }
  };

  return (
    <footer className="relative border-t border-blue-500/10 bg-slate-50/5 dark:bg-black/20 pt-16 sm:pt-20 pb-24 lg:pb-12 overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-px bg-gradient-to-r from-transparent via-blue-500/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
        {/* Left Branding Panel */}
        <div className="md:col-span-4 space-y-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Layers className="w-5 h-5 text-white" />
            </div>
            <span className="text-lg font-bold">Darkshanu<span className="text-blue-500"> AI</span></span>
          </Link>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed max-w-xs">
            Free DeepSeek R1/V3 &amp; Qwen Coder, 1-Prompt AI Video Studio, AI Image Studio &amp; Android APK by @Darkshanu, alongside 30 zero-login browser tools.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            <Link href="/tools/developer/deepseek-reasoner/" className="p-2 rounded-lg glass hover:text-blue-300 transition-colors text-[10px] font-bold px-2.5 text-blue-400" data-hoverable>DeepSeek R1</Link>
            <Link href="/tools/web3-motion/ai-video-studio/" className="p-2 rounded-lg glass hover:text-cyan-300 transition-colors text-[10px] font-bold px-2.5 text-cyan-400" data-hoverable>AI Video Studio</Link>
            <Link href="/tools/image/ai-image-studio/" className="p-2 rounded-lg glass hover:text-fuchsia-300 transition-colors text-[10px] font-bold px-2.5 text-fuchsia-400" data-hoverable>AI Image</Link>
            <a href="https://github.com/Darkshanu/darkshanu.github.io/releases/latest/download/Darkshanu-AI-Video-Studio.apk" className="p-2 rounded-lg glass hover:text-emerald-300 transition-colors text-[10px] font-bold px-2.5 text-emerald-400" data-hoverable>Android APK</a>
            <a href="https://github.com/Darkshanu" target="_blank" rel="noopener noreferrer" aria-label="Darkshanu on GitHub" className="p-2 rounded-lg glass hover:text-blue-500 transition-colors" data-hoverable><GithubIcon /></a>
          </div>
        </div>

        {/* Categories Column */}
        <div className="md:col-span-2 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400">Tool Categories</h4>
          <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
            <li><Link href="/tools/web3-motion/ai-video-studio/" className="hover:text-blue-500 transition-colors font-semibold text-cyan-400">AI Video Studio</Link></li>
            <li><Link href="/tools/developer/deepseek-reasoner/" className="hover:text-blue-500 transition-colors font-semibold text-blue-400">DeepSeek R1 &amp; Qwen</Link></li>
            <li><a href="/sarkari-result-hindi/" className="hover:text-blue-500 transition-colors font-semibold text-amber-400">Sarkari Result Hindi</a></li>
            <li><a href="https://apnasarkariresulthindi2026.blogspot.com/" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">Hindi Sarkari Blog</a></li>
            <li><Link href="/tools/web3-motion/" className="hover:text-blue-500 transition-colors">Web3 &amp; Motion</Link></li>
            <li><Link href="/tools/developer/" className="hover:text-blue-500 transition-colors">Developer Tools</Link></li>
            <li><Link href="/tools/text/" className="hover:text-blue-500 transition-colors">Text &amp; Hinglish</Link></li>
            <li><Link href="/tools/image/" className="hover:text-blue-500 transition-colors">Image Studio</Link></li>
            <li><Link href="/tools/pdf/" className="hover:text-blue-500 transition-colors">PDF Tools</Link></li>
            <li><Link href="/tools/seo/" className="hover:text-blue-500 transition-colors">SEO Generators</Link></li>
          </ul>
        </div>

        {/* Resources & Legal Column */}
        <div className="md:col-span-2 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400">Studio &amp; Legal</h4>
          <ul className="space-y-2.5 text-xs text-slate-500 dark:text-slate-400">
            <li><Link href="/about/" className="hover:text-blue-500 transition-colors">About Studio</Link></li>
            <li><Link href="/privacy-policy/" className="hover:text-blue-500 transition-colors">Privacy Policy</Link></li>
            <li><Link href="/terms/" className="hover:text-blue-500 transition-colors">Terms of Service</Link></li>
            <li><Link href="/contact/" className="hover:text-blue-500 transition-colors">Contact &amp; Support</Link></li>
            <li><a href="https://github.com/Darkshanu/motion-graphics-skills" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">motion-graphics-skills</a></li>
            <li><a href="https://github.com/Darkshanu/web3-agent-skills" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">web3-agent-skills</a></li>
            <li><Link href="/#faq" className="hover:text-blue-500 transition-colors">FAQ &amp; Helpdesk</Link></li>
          </ul>
        </div>

        {/* Newsletter Box */}
        <div className="md:col-span-4 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-blue-600 dark:text-blue-400">Newsletter</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Get weekly updates containing new local sandboxes, advanced prompts, and tutorials.
          </p>
          <form onSubmit={handleSubscribe} className="relative group">
            <input
              type="email"
              placeholder="name@email.com"
              className="w-full pl-4 pr-12 py-3 rounded-xl glass border border-blue-500/10 focus:outline-none focus:border-blue-500 text-xs transition-all"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-hoverable
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-blue-500 hover:bg-blue-600 text-white flex items-center justify-center transition-colors"
              data-hoverable
            >
              <Mail className="w-3.5 h-3.5" />
            </button>
          </form>
          {subscribed && (
            <motion.p
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-[10px] text-green-500 font-bold"
            >
              Subscription saved! Thank you.
            </motion.p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 border-t border-blue-500/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-400 font-medium">
        <p>&copy; {new Date().getFullYear()} Darkshanu AI Studio. MIT Open Source &amp; Client-Side Sandboxed.</p>
        <div className="flex flex-wrap items-center gap-5">
          <Link href="/about/" className="hover:text-blue-500 transition-colors">About</Link>
          <Link href="/privacy-policy/" className="hover:text-blue-500 transition-colors">Privacy Policy</Link>
          <Link href="/terms/" className="hover:text-blue-500 transition-colors">Terms</Link>
          <Link href="/contact/" className="hover:text-blue-500 transition-colors">Contact</Link>
          <a href="/sitemap.xml" className="hover:text-blue-500 transition-colors">XML Sitemap</a>
          <a href="/robots.txt" className="hover:text-blue-500 transition-colors">Robots.txt</a>
          <a href="https://github.com/Darkshanu" target="_blank" rel="noopener noreferrer" className="hover:text-blue-500 transition-colors">GitHub @Darkshanu</a>
        </div>
      </div>
    </footer>
  );
}
