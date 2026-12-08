"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Check, Sparkles } from "lucide-react";
import { AnimatedText, Magnetic } from "@/components/Animations";

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setEmail("");
      }, 3000);
    }
  };

  return (
    <section className="section-spacing relative overflow-hidden bg-slate-50/5 dark:bg-black/5">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-blue-500/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <div className="glass p-8 md:p-12 rounded-[32px] border border-blue-500/10 text-center shadow-lg bg-white/40 dark:bg-slate-950/20 backdrop-blur-lg">
          
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/5 border border-blue-500/10 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600 dark:text-blue-400">
              ToolNova Dispatch
            </span>
          </div>

          <AnimatedText
            text="Deploy Intelligence To Your Inbox"
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold justify-center"
          />
          <motion.p
            className="opacity-60 mt-4 max-w-md mx-auto text-sm leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.35 }}
          >
            Subscribe to our weekly dispatch digest highlighting newly cataloged high-fidelity AI products and new local tool modules.
          </motion.p>

          {/* Input Form container */}
          <motion.form
            onSubmit={handleSubmit}
            className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
          >
            <input
              type="email"
              placeholder="Enter your security-cleared email..."
              required
              className="flex-grow px-5 py-4 rounded-xl glass text-[var(--color-text-primary)] placeholder-slate-400 focus:outline-none focus:border-blue-500 text-sm transition-colors bg-transparent border border-blue-500/10"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-hoverable
            />
            <Magnetic>
              <button
                type="submit"
                className={`px-6 py-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 whitespace-nowrap shadow transition-all duration-300 w-full sm:w-auto ${
                  submitted 
                    ? "bg-green-500 text-white hover:bg-green-600" 
                    : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                }`}
                data-hoverable
              >
                {submitted ? (
                  <>
                    Success <Check className="w-4 h-4 animate-bounce" />
                  </>
                ) : (
                  <>
                    Connect <Send className="w-4 h-4" />
                  </>
                )}
              </button>
            </Magnetic>
          </motion.form>

          <span className="text-[10px] opacity-40 mt-6 block uppercase tracking-wider font-semibold">
            Zero marketing spam. Instant single-click unsubscribe arrays.
          </span>
        </div>
      </div>
    </section>
  );
}
