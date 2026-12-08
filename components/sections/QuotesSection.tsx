"use client";

import { motion } from "framer-motion";
import { Quote, Sparkles, Terminal, Copy, Check } from "lucide-react";
import { useState } from "react";
import Magnetic from "@/components/ui/Magnetic";

export default function QuotesSection() {
  const [copied, setCopied] = useState(false);

  const dailyPrompt = "Act as an experienced Systems Architect. Optimize this React component to guarantee a 60 FPS animation loop under heavy cursor scroll stress. Propose memoized hooks, explain code splittings, and output the optimized TypeScript module.";

  const handleCopy = () => {
    navigator.clipboard.writeText(dailyPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="section-padding py-12 relative">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
        
        {/* Quote of the Day */}
        <motion.div
          className="glass-card p-8 flex flex-col justify-between border border-white/5 relative overflow-hidden group"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -4 }}
        >
          {/* Accent light glow */}
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-blue-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />
          
          <div>
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 mb-6">
              <Quote className="w-5 h-5" />
            </div>
            <p className="text-base sm:text-lg text-white/70 italic leading-relaxed">
              &ldquo;The best way to predict the future is to automate its logic patterns. Artificial Intelligence is not a product; it is the infrastructure of next-generation logic.&rdquo;
            </p>
          </div>
          
          <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center text-xs">
            <span className="font-bold text-white">System Operations Node</span>
            <span className="text-white/40 font-semibold uppercase tracking-wider">Quote of the Day</span>
          </div>
        </motion.div>

        {/* Prompt of the Day */}
        <motion.div
          className="glass-card p-8 flex flex-col justify-between border border-white/5 relative overflow-hidden group"
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          whileHover={{ y: -4 }}
        >
          {/* Accent light glow */}
          <div className="absolute -top-12 -right-12 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl pointer-events-none group-hover:scale-125 transition-transform" />

          <div>
            <div className="flex justify-between items-center mb-6">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Terminal className="w-5 h-5" />
              </div>
              <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 animate-pulse" /> Engineering Choice
              </span>
            </div>
            
            <p className="text-xs sm:text-sm font-mono text-indigo-300 leading-relaxed bg-black/30 p-4 rounded-xl border border-white/5 line-clamp-3 select-all">
              {dailyPrompt}
            </p>
          </div>

          <div className="mt-8 pt-4 border-t border-white/5 flex justify-between items-center">
            <span className="text-[10px] text-white/30 font-semibold uppercase tracking-wider">Prompt of the Day</span>
            <Magnetic>
              <button
                onClick={handleCopy}
                className={`px-4 py-2 rounded-xl flex items-center gap-1.5 text-xs font-bold transition-all shadow-neon ${
                  copied ? "bg-emerald-500 text-white" : "glass text-white/60 hover:text-white"
                }`}
                data-hoverable
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy Prompt"}
              </button>
            </Magnetic>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
