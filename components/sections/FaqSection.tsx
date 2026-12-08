"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, HelpCircle } from "lucide-react";
import AnimatedText from "@/components/ui/AnimatedText";

const faqs = [
  {
    question: "Are the Online Utilities completely free and safe?",
    answer: "Yes, 100%. All utility execution processes (JSON parsing, QR rendering, Base64 calculations, BMI algorithms, and password generation) run locally inside your browser's sandboxed client runtime. No inputs are transmitted to external servers, protecting your privacy and security."
  },
  {
    question: "How do you rate the AI Tools listed in the directory?",
    answer: "Our scoring matrices combine real-world speed tests, logic capability trials, token usage efficiency, context capacity metrics, user bookmark ratios, and ecosystem integration reviews to deliver a transparent, vetted evaluation."
  },
  {
    question: "Can I use Darkshanu's Web3 & Motion Agent Skills in Claude Code, Cursor, or Antigravity?",
    answer: "Yes! Both motion-graphics-skills and web3-agent-skills ship open-standard SKILL.md packs and zero-dependency MCP servers on github.com/Darkshanu with 1-line installers for Claude Code, Cursor, Gemini CLI, and Antigravity."
  },
  {
    question: "Do I need to sign up or create an account to use the utilities?",
    answer: "No registration is required. You can instantly run, format, calculate, generate, or switch cases directly on the page, with zero sign-up friction."
  }
];

export default function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="section-spacing section-padding relative bg-surface-950/20">
      
      {/* Glow Backdrops */}
      <div className="absolute top-1/4 right-0 w-[400px] h-[400px] bg-blue-600/5 blur-[130px] pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16">
          <motion.span
            className="text-xs font-bold text-blue-400 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            FAQ Helpdesk
          </motion.span>
          <AnimatedText
            text="Common Queries Vetted"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-3 justify-center text-white"
          />
        </div>

        {/* Accordions */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="glass rounded-2xl border border-white/5 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between p-6 text-left hover:bg-white/5 transition-colors"
                  data-hoverable
                >
                  <span className="text-sm sm:text-base font-bold text-white flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-blue-400 flex-shrink-0" /> {faq.question}
                  </span>
                  <div className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/50">
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
                    >
                      <div className="px-6 pb-6 text-sm text-white/50 leading-relaxed pl-14">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
