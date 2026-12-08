"use client";

import { motion } from "framer-motion";
import { useMousePosition } from "@/components/providers/MouseProvider";
import { useEffect, useState } from "react";

export default function Background() {
  const { normalizedX, normalizedY } = useMousePosition();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none transition-colors duration-500">
      {/* Dynamic theme adaptive base background */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[var(--color-bg-primary)] via-[var(--color-bg-primary)] to-[var(--color-bg-tertiary)]" />

      {/* Modern Radial Grid Mesh Overlay */}
      <div 
        className="absolute inset-0 opacity-[0.08] dark:opacity-[0.03]"
        style={{
          backgroundImage: `radial-gradient(circle, var(--color-accent) 1px, transparent 1px)`,
          backgroundSize: "32px 32px"
        }}
      />

      {/* Spotlight following cursor with lerping (desktop only) */}
      <motion.div
        className="hidden md:block absolute w-[500px] h-[500px] rounded-full blur-[120px]"
        style={{
          background: "radial-gradient(circle, rgba(37, 99, 235, 0.12) 0%, rgba(37, 99, 235, 0) 70%)",
        }}
        animate={{
          x: normalizedX * 50 - 250 + (typeof window !== "undefined" ? window.innerWidth / 2 : 0),
          y: normalizedY * 50 - 250 + (typeof window !== "undefined" ? window.innerHeight / 2 : 0),
        }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.9 }}
      />

      {/* Floating Ambient Glowing Blobs */}
      <div 
        className="absolute top-1/4 -left-20 w-[260px] h-[260px] md:w-[400px] md:h-[400px] rounded-full blur-[80px] md:blur-[140px] opacity-30 dark:opacity-20 md:animate-float"
        style={{
          background: "radial-gradient(circle, #3b82f6 0%, #60a5fa 50%, transparent 100%)",
        }}
      />
      <div 
        className="absolute bottom-1/4 -right-20 w-[280px] h-[280px] md:w-[450px] md:h-[450px] rounded-full blur-[90px] md:blur-[150px] opacity-30 dark:opacity-20 md:animate-float-delayed"
        style={{
          background: "radial-gradient(circle, #2563eb 0%, #00f0ff 60%, transparent 100%)",
        }}
      />
    </div>
  );
}
