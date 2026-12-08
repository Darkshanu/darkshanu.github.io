"use client";

import { motion } from "framer-motion";

const partners = [
  "Vercel",
  "Stripe",
  "Linear",
  "OpenAI",
  "Anthropic",
  "Gemini",
  "Cursor",
  "Supabase",
  "Framer",
  "Notion"
];

export default function PartnerMarquee() {
  const marqueePartners = [...partners, ...partners, ...partners];

  return (
    <section className="py-10 overflow-hidden relative border-b border-white/5 bg-surface-950/10">
      
      {/* Soft gradient edges */}
      <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-surface-950 to-transparent z-10 pointer-events-none" />
      <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-surface-950 to-transparent z-10 pointer-events-none" />

      <div className="flex gap-12 w-max">
        <motion.div
          className="flex gap-16 items-center w-max"
          animate={{ x: ["0%", "-33.33%"] }}
          transition={{
            x: { duration: 25, repeat: Infinity, ease: "linear" }
          }}
        >
          {marqueePartners.map((p, idx) => (
            <span
              key={`${p}-${idx}`}
              className="text-base sm:text-lg font-bold tracking-[0.15em] uppercase text-white/20 hover:text-white/60 transition-colors select-none"
            >
              {p}
            </span>
          ))}
        </motion.div>
      </div>

    </section>
  );
}
