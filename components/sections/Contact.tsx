"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Upload, Cpu, Award, Sparkles, Check } from "lucide-react";
import AnimatedText from "@/components/ui/AnimatedText";
import { mainCategories } from "@/data/aiTools";
import Magnetic from "@/components/ui/Magnetic";

export default function Contact() {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState(mainCategories[0]);
  const [pricing, setPricing] = useState("Free");
  const [desc, setDesc] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && url) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setName("");
        setUrl("");
        setDesc("");
      }, 3500);
    }
  };

  return (
    <section id="contact" className="section-spacing section-padding relative bg-surface-950/10">
      
      {/* Background spotlights */}
      <div className="absolute top-1/2 left-0 w-full h-[300px] -translate-y-1/2 bg-blue-600/3 blur-[140px] pointer-events-none" />

      <div className="max-w-5xl mx-auto relative z-10 grid lg:grid-cols-12 gap-12 items-center">
        
        {/* Left Side: Pitch info */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <motion.span
            className="text-xs font-bold text-blue-400 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Launch System
          </motion.span>
          <AnimatedText
            text="Catalog Your Innovation"
            className="text-3xl sm:text-4xl font-extrabold text-white"
          />
          <p className="text-sm text-white/50 leading-relaxed mt-2">
            Are you building a state-of-the-art AI model, LLM framework, text scraper, or custom developer utility sandbox? Vett your launch with us.
          </p>

          <div className="space-y-4 mt-4">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Advanced Scoring Vetting</h4>
                <p className="text-xs text-white/40 mt-1">Get custom benchmarks on compliance and speed.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 flex-shrink-0">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Global Index Exposure</h4>
                <p className="text-xs text-white/40 mt-1">Reach over 250k monthly active developers.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Glass submission Form */}
        <div className="lg:col-span-7">
          <motion.div
            className="glass p-6 md:p-8 rounded-3xl border border-white/10 shadow-glass-lg relative"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="contact-form"
                  onSubmit={handleSubmit}
                  className="space-y-5"
                  exit={{ opacity: 0, scale: 0.9 }}
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-white/60 font-semibold">Tool Name:</label>
                      <input
                        type="text"
                        required
                        className="w-full px-4 py-3 rounded-xl glass text-white placeholder-white/20 focus:outline-none focus:border-blue-400 text-sm"
                        placeholder="e.g. AetherCode"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        data-hoverable
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/60 font-semibold">Endpoint URL:</label>
                      <input
                        type="url"
                        required
                        className="w-full px-4 py-3 rounded-xl glass text-white placeholder-white/20 focus:outline-none focus:border-blue-400 text-sm"
                        placeholder="https://aethercode.dev"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        data-hoverable
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs text-white/60 font-semibold">Category Domain:</label>
                      <select
                        className="w-full px-4 py-3 rounded-xl glass text-white bg-surface-950 focus:outline-none focus:border-blue-400 text-sm cursor-pointer"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        data-hoverable
                      >
                        {mainCategories.map((c) => (
                          <option key={c} value={c} className="bg-surface-950 text-white">{c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs text-white/60 font-semibold">Pricing Structure:</label>
                      <select
                        className="w-full px-4 py-3 rounded-xl glass text-white bg-surface-950 focus:outline-none focus:border-blue-400 text-sm cursor-pointer"
                        value={pricing}
                        onChange={(e) => setPricing(e.target.value)}
                        data-hoverable
                      >
                        <option value="Free" className="bg-surface-950 text-white">Free Access</option>
                        <option value="Freemium" className="bg-surface-950 text-white">Freemium Tier</option>
                        <option value="Paid" className="bg-surface-950 text-white">Paid Subscription</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs text-white/60 font-semibold">Elevator description:</label>
                    <textarea
                      required
                      className="w-full h-24 px-4 py-3 rounded-xl glass text-white placeholder-white/20 focus:outline-none focus:border-blue-400 text-sm"
                      placeholder="Detail core capabilities and parameters..."
                      value={desc}
                      onChange={(e) => setDesc(e.target.value)}
                    />
                  </div>

                  <Magnetic>
                    <button
                      type="submit"
                      className="w-full py-4 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-neon transition-all"
                      data-hoverable
                    >
                      Deploy System Review <Send className="w-3.5 h-3.5" />
                    </button>
                  </Magnetic>
                </motion.form>
              ) : (
                <motion.div
                  key="success-message"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
                    <Check className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h4 className="text-lg font-bold text-white flex items-center gap-2">
                    Deployment Initiated <Sparkles className="w-4 h-4 text-blue-400" />
                  </h4>
                  <p className="text-sm text-white/50 max-w-sm mt-3 leading-relaxed">
                    Submission packet compiled and parsed locally. AetherNode indexing editors will test your sandbox parameters and deploy verification scores shortly.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

      </div>
    </section>
  );
}
