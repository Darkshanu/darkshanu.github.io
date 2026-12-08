"use client";

import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import AnimatedText from "@/components/ui/AnimatedText";
import MagneticButton from "@/components/ui/MagneticButton";
import ScrollIndicator from "@/components/ui/ScrollIndicator";
import { useMousePosition } from "@/components/providers/MouseProvider";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-20 h-20 rounded-full border-2 border-primary-500/30 border-t-primary-500 animate-spin" />
    </div>
  ),
});

export default function HeroSection() {
  const { normalizedX, normalizedY } = useMousePosition();

  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center overflow-hidden"
    >
      {/* Animated mesh gradient background */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-gradient-to-br from-surface-950 via-surface-900 to-primary-950" />
        <motion.div
          className="absolute top-1/4 -left-32 w-[500px] h-[500px] rounded-full bg-primary-600/10 blur-[120px]"
          animate={{
            x: normalizedX * 30,
            y: normalizedY * 30,
          }}
          transition={{ type: "tween", ease: "linear", duration: 0.5 }}
        />
        <motion.div
          className="absolute bottom-1/4 -right-32 w-[400px] h-[400px] rounded-full bg-primary-500/8 blur-[100px]"
          animate={{
            x: normalizedX * -20,
            y: normalizedY * -20,
          }}
          transition={{ type: "tween", ease: "linear", duration: 0.5 }}
        />
        <motion.div
          className="absolute top-1/2 left-1/2 w-[600px] h-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-neon-blue/5 blur-[150px]"
          animate={{
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Floating decorative elements */}
      <motion.div
        className="absolute top-20 right-20 w-2 h-2 bg-primary-400 rounded-full hidden lg:block"
        animate={{
          y: [0, -15, 0],
          opacity: [0.3, 0.8, 0.3],
          x: normalizedX * 10,
        }}
        transition={{
          y: { duration: 3, repeat: Infinity },
          opacity: { duration: 3, repeat: Infinity },
        }}
      />
      <motion.div
        className="absolute bottom-40 left-32 w-3 h-3 border border-primary-400/40 rounded-full hidden lg:block"
        animate={{
          y: [0, -20, 0],
          rotate: [0, 180, 360],
          x: normalizedX * 15,
        }}
        transition={{
          y: { duration: 4, repeat: Infinity },
          rotate: { duration: 8, repeat: Infinity },
        }}
      />
      <motion.div
        className="absolute top-1/3 left-1/4 w-1 h-1 bg-neon-light rounded-full hidden lg:block"
        animate={{
          y: [0, -10, 0],
          opacity: [0.2, 0.6, 0.2],
        }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 w-full grid lg:grid-cols-2 gap-12 items-center pt-20">
        {/* Left text content */}
        <div className="flex flex-col gap-8">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs font-semibold text-primary-300 tracking-wider uppercase">
              <span className="w-2 h-2 bg-primary-400 rounded-full animate-pulse" />
              New Collection 2026
            </span>
          </motion.div>

          <AnimatedText
            text="Step Into The Future Of Style"
            className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-extrabold leading-[0.95] tracking-tight"
            delay={0.5}
          />

          <motion.p
            className="text-lg text-white/50 max-w-lg leading-relaxed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.8 }}
          >
            Discover premium footwear crafted with cutting-edge technology and
            timeless design. Where performance meets luxury.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.5, duration: 0.8 }}
          >
            <MagneticButton className="btn-primary text-base" strength={0.2}>
              <span className="relative z-10">Shop Collection</span>
              <div className="absolute inset-0 bg-gradient-to-r from-primary-400 to-primary-600 opacity-0 hover:opacity-100 transition-opacity duration-300 rounded-2xl" />
            </MagneticButton>

            <MagneticButton className="btn-secondary text-base" strength={0.2}>
              Explore More
            </MagneticButton>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="flex gap-8 pt-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.8, duration: 0.8 }}
          >
            {[
              { value: "50K+", label: "Happy Customers" },
              { value: "200+", label: "Premium Styles" },
              { value: "4.9", label: "Average Rating" },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <span className="text-2xl font-bold gradient-text">{stat.value}</span>
                <span className="text-xs text-white/40 mt-1">{stat.label}</span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Right 3D scene */}
        <motion.div
          className="relative w-full h-[400px] sm:h-[500px] lg:h-[600px]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <HeroScene />
          {/* Glow behind shoe */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-primary-500/20 rounded-full blur-[80px] pointer-events-none" />
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10">
        <ScrollIndicator />
      </div>
    </section>
  );
}
