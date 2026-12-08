"use client";

import { motion } from "framer-motion";
import { Palette, FileText, Type, Braces, Search, Calculator, RefreshCw, ArrowRight } from "lucide-react";
import { AnimatedText, Tilt } from "@/components/Animations";

const categoriesData = [
  {
    name: "Image Tools",
    icon: Palette,
    description: "Compress, resize, crop, and design gorgeous linear gradients in-browser.",
    gradient: "from-blue-500/10 to-indigo-500/10",
    borderGlow: "hover:border-blue-400/40",
    count: 12,
    slug: "image"
  },
  {
    name: "PDF Tools",
    icon: FileText,
    description: "Inspect metadata schemas and compile plain text into PDF documents locally.",
    gradient: "from-indigo-500/10 to-cyan-500/10",
    borderGlow: "hover:border-indigo-400/40",
    count: 8,
    slug: "pdf"
  },
  {
    name: "Text Tools",
    icon: Type,
    description: "Convert string case capitalizations, generate paragraphs, and check text differences.",
    gradient: "from-cyan-500/10 to-blue-500/10",
    borderGlow: "hover:border-cyan-400/40",
    count: 15,
    slug: "text"
  },
  {
    name: "Developer Tools",
    icon: Braces,
    description: "Format JSON, encode/decode Base64 strings, generate secure keys, and compile checksum hashes.",
    gradient: "from-blue-600/10 to-indigo-600/10",
    borderGlow: "hover:border-blue-500/40",
    count: 22,
    slug: "developer"
  },
  {
    name: "SEO Tools",
    icon: Search,
    description: "Compile compliant Robots.txt rules and generate SEO meta tags with Google listings previews.",
    gradient: "from-indigo-500/10 to-teal-500/10",
    borderGlow: "hover:border-indigo-400/40",
    count: 6,
    slug: "seo"
  },
  {
    name: "Calculators",
    icon: Calculator,
    description: "Evaluate BMI indexes, GST tax invoices, loan EMI paybacks, and exact date milestone ages.",
    gradient: "from-blue-500/10 to-cyan-500/10",
    borderGlow: "hover:border-blue-400/40",
    count: 18,
    slug: "calculator"
  },
  {
    name: "Converters",
    icon: RefreshCw,
    description: "Convert dimensions, lengths, temperatures, and weights client-side.",
    gradient: "from-cyan-500/10 to-teal-500/10",
    borderGlow: "hover:border-cyan-400/40",
    count: 14,
    slug: "converter"
  }
];

export default function CategoriesSection() {
  const handleScrollToPlayground = () => {
    const el = document.getElementById("playground");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="categories" className="section-spacing relative bg-slate-50/5 dark:bg-black/5">
      <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-blue-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative">
        <div className="text-center mb-16 space-y-4">
          <motion.span
            className="text-xs font-bold text-blue-500 uppercase tracking-[0.25em]"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Browse By Category
          </motion.span>
          <AnimatedText
            text="Explore Toolboxes"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold justify-center"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {categoriesData.map((cat, index) => {
            const Icon = cat.icon;
            return (
              <motion.div
                key={cat.name}
                onClick={handleScrollToPlayground}
                className="h-full rounded-3xl"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, duration: 0.5 }}
              >
                <Tilt className={`glass p-8 group cursor-pointer relative overflow-hidden rounded-3xl border border-blue-500/10 transition-all duration-300 shadow-md ${cat.borderGlow} h-full`}>
                  {/* Background gradient */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${cat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-2xl bg-blue-500/5 flex items-center justify-center border border-blue-500/10 text-blue-500">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2.5 py-1 rounded-full bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10">
                        {cat.count} sandboxes
                      </span>
                    </div>
                    
                    <div>
                      <h3 className="text-lg font-bold group-hover:text-blue-500 transition-colors">{cat.name}</h3>
                      <p className="text-xs opacity-60 leading-relaxed mt-2">{cat.description}</p>
                    </div>

                    <div className="pt-2 flex items-center gap-1 text-[11px] font-bold text-blue-500 group-hover:translate-x-1 transition-transform">
                      Explore Sandbox <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Tilt>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
