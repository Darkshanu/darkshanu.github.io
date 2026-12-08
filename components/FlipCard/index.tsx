"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Wrench } from "lucide-react";
import Link from "next/link";

interface FlipCardProps {
  title: string;
  description: string;
  gradient: string;
  toolsList: { name: string; href: string }[];
  icon: any;
}

export default function FlipCard({
  title,
  description,
  gradient,
  toolsList,
  icon: IconComponent,
}: FlipCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="relative w-full h-[280px] cursor-pointer perspective"
      onClick={() => setIsFlipped((prev) => !prev)}
      onMouseEnter={() => {
        if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
          setIsFlipped(true);
        }
      }}
      onMouseLeave={() => {
        if (typeof window !== "undefined" && window.matchMedia("(hover: hover)").matches) {
          setIsFlipped(false);
        }
      }}
    >
      <motion.div
        className="w-full h-full preserve-3d relative"
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      >
        {/* Front Face */}
        <div className={`absolute inset-0 backface-hidden rounded-3xl p-8 flex flex-col justify-between glass border border-blue-500/10 shadow-lg overflow-hidden`}>
          {/* Accent glow */}
          <div className={`absolute -top-12 -right-12 w-32 h-32 bg-gradient-to-br ${gradient} opacity-20 blur-xl`} />

          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/5 flex items-center justify-center border border-blue-500/10 text-blue-600 dark:text-blue-400">
              <IconComponent className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-blue-400">
            <span className="sm:hidden">Tap to view tools</span>
            <span className="hidden sm:inline">Hover to view tools</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 backface-hidden rounded-3xl p-6 flex flex-col justify-between bg-white dark:bg-slate-900 border border-blue-500/20 shadow-xl overflow-hidden rotate-y-180">
          <div className="space-y-3">
            <h4 className="font-bold text-sm text-blue-600 dark:text-blue-400 uppercase tracking-wider">
              {title} Toolbox
            </h4>
            <div className="flex flex-col gap-1.5 max-h-[140px] overflow-y-auto">
              {toolsList.map((t) => (
                <Link
                  key={t.name}
                  href={t.href}
                  onClick={(e) => e.stopPropagation()}
                  className="text-xs font-semibold py-2 px-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-blue-500/5 hover:text-blue-500 border border-transparent hover:border-blue-500/10 flex items-center justify-between group/link transition-all"
                >
                  <span>{t.name}</span>
                  <ArrowRight className="w-3.5 h-3.5 opacity-100 sm:opacity-0 sm:group-hover/link:opacity-100 group-hover/link:translate-x-0.5 transition-all" />
                </Link>
              ))}
            </div>
          </div>

          <div className="text-[10px] text-slate-400">
            {toolsList.length} functional sandboxes ready
          </div>
        </div>
      </motion.div>

      <style jsx global>{`
        .perspective {
          perspective: 1000px;
        }
        .preserve-3d {
          transform-style: preserve-3d;
        }
        .backface-hidden {
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }
        .rotate-y-180 {
          transform: rotateY(180deg);
        }
      `}</style>
    </div>
  );
}
