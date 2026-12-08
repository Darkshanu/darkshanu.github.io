"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Star, Flame, Bookmark } from "lucide-react";
import { aiTools } from "@/data/aiTools";

export default function TrendingSection() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  
  // Duplicate tools for continuous scrolling marquee
  const marqueeTools = [...aiTools, ...aiTools];

  return (
    <section id="trending" ref={ref} className="section-spacing overflow-hidden relative bg-slate-50/5 dark:bg-black/10">
      
      {/* Light Blur background */}
      <div className="absolute top-1/2 left-0 w-full h-[250px] -translate-y-1/2 bg-blue-600/3 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <motion.span
              className="text-xs font-bold text-blue-500 uppercase tracking-[0.25em]"
              initial={{ opacity: 0, y: 15 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
            >
              Popular Vibe
            </motion.span>
            <motion.h2
              className="text-3xl sm:text-4xl font-extrabold mt-2"
              initial={{ opacity: 0, y: 15 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.1 }}
            >
              Trending Innovations
            </motion.h2>
          </div>
          <motion.p
            className="opacity-50 max-w-sm text-xs leading-relaxed"
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : {}}
            transition={{ delay: 0.2 }}
          >
            These systems are capturing the highest metrics, active developer API queries, and bookmark saves this week.
          </motion.p>
        </div>
      </div>

      {/* Marquee Row */}
      <div className="relative group/marquee py-4">
        {/* Soft edge masking adapting to theme */}
        <div className="absolute left-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-r from-[var(--color-bg-primary)] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 sm:w-40 bg-gradient-to-l from-[var(--color-bg-primary)] to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex gap-6 w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            x: { duration: 32, repeat: Infinity, ease: "linear" }
          }}
          whileHover={{ animationPlayState: "paused" }}
          style={{ animationPlayState: "running" }}
        >
          {marqueeTools.map((tool, index) => (
            <div
              key={`${tool.id}-${index}`}
              className="flex-shrink-0 w-[290px] glass-card p-5 group cursor-pointer hover:border-blue-500/25"
              data-hoverable
            >
              <div className="flex justify-between items-center mb-4">
                <span className="text-[28px]">{tool.logo}</span>
                <div className="flex items-center gap-1 bg-blue-500/5 border border-blue-500/10 px-2 py-0.5 rounded-md text-[10px] text-amber-500 font-bold">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {tool.rating}
                </div>
              </div>

              <div>
                <span className="text-[9px] uppercase tracking-wider text-blue-500 font-bold">{tool.category}</span>
                <h3 className="text-sm font-bold mt-0.5">{tool.name}</h3>
                <p className="text-xs opacity-60 leading-relaxed mt-2 line-clamp-2">{tool.shortDescription}</p>
              </div>

              <div className="flex items-center justify-between border-t border-blue-500/5 pt-3 mt-4 text-[10px] opacity-40">
                <span className="flex items-center gap-1 font-bold">
                  <Flame className="w-3.5 h-3.5 text-amber-500" /> {tool.pricing}
                </span>
                <span className="flex items-center gap-1">
                  <Bookmark className="w-3.5 h-3.5" /> {tool.saves.toLocaleString()} saves
                </span>
              </div>
            </div>
          ))}
        </motion.div>
      </div>

    </section>
  );
}
