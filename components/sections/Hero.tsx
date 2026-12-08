"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Search, Sparkles, Cpu, Wrench, ArrowRight } from "lucide-react";
import { useMousePosition } from "@/components/providers/MouseProvider";
import { useState } from "react";
import AnimatedText from "@/components/ui/AnimatedText";
import ScrollIndicator from "@/components/ui/ScrollIndicator";

const FloatingShapes = dynamic(() => import("@/components/three/FloatingShapes"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-16 h-16 rounded-full border-2 border-blue-500/20 border-t-blue-500 animate-spin" />
    </div>
  ),
});

export default function Hero() {
  const { normalizedX, normalizedY } = useMousePosition();
  const [searchVal, setSearchVal] = useState("");

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchVal) return;
    
    // Smooth scroll down to playground or directories depending on query matches
    const searchTarget = searchVal.toLowerCase();
    if (["qr", "password", "counter", "json", "bmi", "base64", "color", "case", "gradient"].some(k => searchTarget.includes(k))) {
      const playground = document.getElementById("playground");
      playground?.scrollIntoView({ behavior: "smooth" });
    } else {
      const directory = document.getElementById("ai-directory");
      directory?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center overflow-hidden pt-24 pb-12">
      
      {/* Background gradients and interactive ambient spotlight */}
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950" />
        
        {/* Dynamic mouse spotlight */}
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[140px] pointer-events-none"
          animate={{
            x: normalizedX * 50 - 300 + (typeof window !== "undefined" ? window.innerWidth / 2 : 0),
            y: normalizedY * 50 - 300 + (typeof window !== "undefined" ? window.innerHeight / 2 : 0),
          }}
          transition={{ type: "tween", ease: "easeOut", duration: 0.8 }}
        />
        
        {/* Floating gradient mesh glow blobs */}
        <div className="absolute top-1/4 -left-20 w-[450px] h-[450px] bg-indigo-500/5 rounded-full blur-[120px] animate-float-slow" />
        <div className="absolute bottom-1/4 -right-20 w-[450px] h-[450px] bg-cyan-500/5 rounded-full blur-[120px] animate-float-delayed" />
      </div>

      {/* Grid Pattern overlay for tech aesthetics */}
      <div 
        className="absolute inset-0 opacity-[0.03] z-0 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(circle, #ffffff 1px, transparent 1px)`,
          backgroundSize: "32px 32px"
        }}
      />

      <div className="max-w-7xl mx-auto px-6 relative z-10 w-full grid lg:grid-cols-12 gap-12 items-center">
        
        {/* Hero Left Content */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full glass border border-white/5 w-fit"
          >
            <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-blue-300">
              The Ultimate AI Hub & Utility Sandbox
            </span>
          </motion.div>

          <div className="space-y-4">
            <AnimatedText
              text="Decentralize Your AI Workflows"
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight gradient-text"
              delay={0.1}
            />
            <motion.p
              className="text-sm sm:text-base text-white/50 max-w-xl leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              Discover elite vetted AI models, automate writing, code or audio tasks, and run interactive client-side developer utility code blocks without latency.
            </motion.p>
          </div>

          {/* Real-time Global Search bar */}
          <motion.form
            onSubmit={handleQuickSearch}
            className="relative max-w-lg mt-2"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.0, duration: 0.6 }}
          >
            <div className="relative group/search">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30 group-focus-within/search:text-blue-400 transition-colors" />
              <input
                type="text"
                placeholder="Search tools... (e.g. 'Claude', 'QR code', 'JSON')"
                className="w-full pl-14 pr-16 py-5 rounded-2xl glass border border-white/10 text-white placeholder-white/30 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-500/10 text-sm transition-all"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                data-hoverable
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-all"
                data-hoverable
              >
                Scan <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.form>

          {/* Quick Stats / Category Indicators */}
          <motion.div
            className="flex flex-wrap gap-4 mt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.3 }}
          >
            <a href="#ai-directory" className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-white/60 hover:text-white transition-all border border-white/5" data-hoverable>
              <Cpu className="w-4 h-4 text-indigo-400" />
              Browse 500+ AI Directory
            </a>
            <a href="#playground" className="flex items-center gap-2 px-4 py-2.5 rounded-xl glass hover:bg-white/10 text-xs font-semibold text-white/60 hover:text-white transition-all border border-white/5" data-hoverable>
              <Wrench className="w-4 h-4 text-cyan-400" />
              Open 20+ Free Sandboxes
            </a>
          </motion.div>
        </div>

        {/* Hero Right 3D Visualizer Canvas */}
        <motion.div
          className="lg:col-span-5 h-[400px] sm:h-[450px] lg:h-[500px] w-full relative"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-indigo-500/10 rounded-full blur-[80px] z-0 pointer-events-none" />
          <FloatingShapes />
        </motion.div>
      </div>

      {/* Hero Bottom Scroll Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator />
      </div>
    </section>
  );
}
