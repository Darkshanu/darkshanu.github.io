"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { aiTools, mainCategories } from "@/data/aiTools";
import AiToolCard from "@/components/ui/AiToolCard";
import AnimatedText from "@/components/ui/AnimatedText";

export default function AiDirectory() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredTools =
    selectedCategory === "All"
      ? aiTools
      : aiTools.filter((t) => t.category === selectedCategory);

  return (
    <section id="ai-directory" className="section-spacing section-padding relative bg-surface-950/20">
      
      {/* Visual Accent Glows */}
      <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16">
          <motion.span
            className="text-xs font-bold text-blue-400 uppercase tracking-[0.25em]"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Vetted Index
          </motion.span>
          <AnimatedText
            text="Explore AI Innovations"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-3 justify-center text-white"
          />
          <motion.p
            className="text-white/40 mt-4 max-w-lg mx-auto text-sm leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            Browse curated advanced AI models cataloged by domain capability, featuring developer scores, specifications, and quick bookmarking.
          </motion.p>
        </div>

        {/* Categories Tab Filters */}
        <motion.div
          className="flex flex-wrap justify-center gap-2 mb-12"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {["All", ...mainCategories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
                selectedCategory === cat
                  ? "bg-blue-500 text-white shadow-neon"
                  : "glass text-white/50 hover:text-white hover:border-blue-500/20"
              }`}
              data-hoverable
            >
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Directory Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          layout
        >
          <AnimatePresence mode="popLayout">
            {filteredTools.map((tool, idx) => (
              <motion.div
                key={tool.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35 }}
              >
                <AiToolCard tool={tool} index={idx} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        
      </div>
    </section>
  );
}
