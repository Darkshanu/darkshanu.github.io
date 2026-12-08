"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Layers } from "lucide-react";

export default function LoadingScreen() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Skip blocking splash on mobile or repeat visits in the same session
    const alreadyLoaded = sessionStorage.getItem("toolnova-loaded");
    const isMobile = window.innerWidth < 768;
    if (alreadyLoaded || isMobile) {
      return;
    }

    setLoading(true);
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          sessionStorage.setItem("toolnova-loaded", "1");
          setTimeout(() => setLoading(false), 120);
          return 100;
        }
        return prev + 35;
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          className="fixed inset-0 z-[99999] bg-[var(--color-bg-primary)] flex flex-col items-center justify-center gap-8"
          exit={{
            opacity: 0,
            scale: 0.98,
            filter: "blur(10px)",
            transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
          }}
        >
          {/* Logo animation */}
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
              <Layers className="w-6 h-6 text-white animate-pulse" />
            </div>
            <span className="text-2xl font-bold tracking-wider">
              Tool<span className="text-blue-500">Nova</span>
            </span>
          </motion.div>

          {/* Progress bar */}
          <div className="w-48 h-1 bg-blue-500/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>

          {/* Loading text */}
          <motion.span
            className="text-[10px] opacity-40 uppercase tracking-[0.3em] font-semibold"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.2, repeat: Infinity }}
          >
            Orchestrating Workspace Nodes
          </motion.span>

          {/* Background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-blue-500/5 rounded-full blur-[140px] pointer-events-none" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
