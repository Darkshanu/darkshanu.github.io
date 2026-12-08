"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Braces, FileText, Palette, Calculator, Search, Shield, Settings, Sparkles, X } from "lucide-react";
import { onlineUtilities, utilityCategories } from "@/data/onlineUtilities";
import ToolCard from "@/components/ToolCard";
import FlipCard from "@/components/FlipCard";
import { AnimatedText, ScrollReveal } from "@/components/Animations";

const categoryIconMap: Record<string, any> = {
  "Web3 & Motion": Sparkles,
  "Developer Tools": Braces,
  "Text Tools": FileText,
  "Image Tools": Palette,
  "PDF Tools": FileText,
  "SEO Tools": Settings,
  "Calculators": Calculator,
  "Converters": Braces,
};

const categoryGradientMap: Record<string, string> = {
  "Web3 & Motion": "from-violet-500 to-cyan-500",
  "Developer Tools": "from-blue-500 to-indigo-500",
  "Text Tools": "from-cyan-500 to-blue-500",
  "Image Tools": "from-indigo-500 to-purple-500",
  "PDF Tools": "from-red-500 to-orange-500",
  "SEO Tools": "from-teal-500 to-emerald-500",
  "Calculators": "from-blue-600 to-cyan-500",
  "Converters": "from-sky-500 to-indigo-500",
};

export default function UtilityPlayground() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const handleFilter = (e: Event) => {
      const custom = e as CustomEvent<string>;
      if (typeof custom.detail === "string") {
        setSelectedCategory("All");
        setSearchQuery(custom.detail);
      }
    };
    window.addEventListener("toolnova:filter-tools", handleFilter);
    return () => window.removeEventListener("toolnova:filter-tools", handleFilter);
  }, []);

  const filteredTools = onlineUtilities.filter((tool) => {
    const matchesCategory = selectedCategory === "All" || tool.category === selectedCategory;
    const matchesSearch =
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <section id="playground" className="section-spacing relative bg-slate-50/5 dark:bg-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16 space-y-4">
          <motion.span
            className="text-xs font-bold text-blue-500 uppercase tracking-[0.25em]"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Interactive Workspace
          </motion.span>
          <AnimatedText
            text="Local Utility Sandbox Console"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold justify-center"
          />
          <motion.p
            className="text-sm opacity-60 max-w-lg mx-auto leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            Access our functional, secure tools execute client-side. Zero latency, complete offline privacy, zero databases.
          </motion.p>
        </div>

        {/* Featured Category Flip Cards Row */}
        <ScrollReveal delay={0.2}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {utilityCategories.slice(0, 3).map((cat) => {
              const catTools = onlineUtilities.filter(t => t.category === cat);
              return (
                <FlipCard
                  key={cat}
                  title={cat}
                  description={`Run secure, custom client-side actions in our modular ${cat.toLowerCase()} panel.`}
                  gradient={categoryGradientMap[cat]}
                  icon={categoryIconMap[cat]}
                  toolsList={catTools.map(t => ({ name: t.name, href: `/tools/${t.categorySlug}/${t.slug}` }))}
                />
              );
            })}
          </div>
        </ScrollReveal>

        {/* Discovery Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 md:gap-6 mb-10 md:mb-12">
          {/* Categories Horizontal Selector (scrollable on phones) */}
          <div className="flex flex-nowrap md:flex-wrap gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {["All", ...utilityCategories].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
                  selectedCategory === cat
                    ? "bg-blue-500 text-white shadow-md shadow-blue-500/10"
                    : "glass hover:bg-black/5 dark:hover:bg-white/10 opacity-75 hover:opacity-100 border border-blue-500/10"
                }`}
                data-hoverable
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Box Input */}
          <div className="relative w-full md:max-w-xs group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors" />
            <input
              type="text"
              placeholder="Search sandbox tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-9 py-3 md:py-2.5 rounded-xl glass border border-blue-500/10 text-sm md:text-xs focus:outline-none focus:border-blue-500"
              data-hoverable
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-blue-500"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Tools Cards Grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          layout
        >
          <AnimatePresence mode="popLayout">
            {filteredTools.map((tool) => (
              <motion.div
                key={tool.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
              >
                <ToolCard
                  id={tool.id}
                  name={tool.name}
                  category={tool.category}
                  description={tool.description}
                  icon={tool.icon}
                  href={`/tools/${tool.categorySlug}/${tool.slug}`}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredTools.length === 0 && (
          <div className="py-20 text-center glass border border-blue-500/10 rounded-3xl">
            <p className="text-sm text-slate-500">No sandbox tools found matching your criteria.</p>
          </div>
        )}
        
      </div>
    </section>
  );
}
