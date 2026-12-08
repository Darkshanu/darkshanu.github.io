"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Search, Sparkles } from "lucide-react";
import { promptsData } from "@/data/prompts";
import { AnimatedText, Magnetic, Tilt } from "@/components/Animations";

export default function PromptLibrary() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [searchVal, setSearchVal] = useState("");

  const categoriesList = ["All", "ChatGPT", "Midjourney", "Claude", "Gemini", "Coding", "Marketing", "Business"];

  const filteredPrompts = promptsData.filter((prompt) => {
    const matchesCategory = activeCategory === "All" || prompt.category === activeCategory;
    const matchesSearch = prompt.title.toLowerCase().includes(searchVal.toLowerCase()) || 
                          prompt.content.toLowerCase().includes(searchVal.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section id="prompts" className="section-spacing relative bg-slate-50/5 dark:bg-black/5">
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-blue-500/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16 space-y-4">
          <motion.span
            className="text-xs font-bold text-blue-500 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Vault Prompts
          </motion.span>
          <AnimatedText
            text="Interactive Prompts Library"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold justify-center"
          />
          <motion.p
            className="opacity-60 max-w-lg mx-auto text-sm leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            Vetted inputs ready to copy and paste to ChatGPT, Claude, Midjourney, and inline editor context tools.
          </motion.p>
        </div>

        {/* Filter and Search controls */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          
          {/* Categories track */}
          <div className="flex flex-wrap gap-2 justify-center md:justify-start">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  activeCategory === cat
                    ? "bg-blue-500 text-white shadow-md shadow-blue-500/10"
                    : "glass opacity-70 hover:opacity-100 border border-blue-500/5"
                }`}
                data-hoverable
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search box */}
          <div className="relative w-full md:max-w-xs group/search">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within/search:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search prompts..."
              className="w-full pl-11 pr-4 py-3 rounded-xl glass border border-blue-500/10 bg-transparent focus:outline-none focus:border-blue-500 text-xs transition-colors"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              data-hoverable
            />
          </div>

        </div>

        {/* Prompts list */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredPrompts.map((prompt) => (
              <motion.div
                key={prompt.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="h-full rounded-3xl"
              >
                <Tilt className="glass p-6 border border-blue-500/10 flex flex-col justify-between relative group overflow-hidden rounded-3xl h-full">
                  {/* Visual glow on hover */}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-tr from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10 text-[9px] font-bold uppercase tracking-wider">
                        {prompt.category}
                      </span>
                      <span className="text-[10px] opacity-40 font-semibold">By {prompt.author}</span>
                    </div>

                    <h3 className="text-base font-bold leading-snug group-hover:text-blue-500 transition-colors">
                      {prompt.title}
                    </h3>
                    
                    <p className="text-xs font-mono opacity-70 leading-relaxed bg-black/5 dark:bg-white/5 p-3 rounded-xl border border-blue-500/5 line-clamp-4 select-all">
                      {prompt.content}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-blue-500/5 relative z-10 w-full">
                    <span className="text-[10px] text-amber-500 font-semibold flex items-center gap-1">
                      ★ {prompt.rating}
                    </span>
                    <Magnetic>
                      <button
                        onClick={() => handleCopy(prompt.id, prompt.content)}
                        className={`px-4 py-2 rounded-xl flex items-center gap-1 text-[11px] font-bold transition-all shadow ${
                          copiedId === prompt.id ? "bg-green-500 text-white" : "glass hover:bg-black/5 dark:hover:bg-white/5"
                        }`}
                        data-hoverable
                      >
                        {copiedId === prompt.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedId === prompt.id ? "Copied" : "Copy Code"}
                      </button>
                    </Magnetic>
                  </div>
                </Tilt>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

      </div>
    </section>
  );
}
