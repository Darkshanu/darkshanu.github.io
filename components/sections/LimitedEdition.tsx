"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import AnimatedText from "@/components/ui/AnimatedText";
import MagneticButton from "@/components/ui/MagneticButton";
import { products } from "@/data/products";

function CountdownTimer() {
  const [timeLeft, setTimeLeft] = useState({
    days: 3,
    hours: 14,
    minutes: 27,
    seconds: 45,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev;
        seconds--;
        if (seconds < 0) { seconds = 59; minutes--; }
        if (minutes < 0) { minutes = 59; hours--; }
        if (hours < 0) { hours = 23; days--; }
        if (days < 0) { days = 0; hours = 0; minutes = 0; seconds = 0; }
        return { days, hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const units = [
    { value: timeLeft.days, label: "Days" },
    { value: timeLeft.hours, label: "Hours" },
    { value: timeLeft.minutes, label: "Min" },
    { value: timeLeft.seconds, label: "Sec" },
  ];

  return (
    <div className="flex gap-3">
      {units.map((unit) => (
        <div key={unit.label} className="flex flex-col items-center">
          <div className="w-16 h-16 sm:w-20 sm:h-20 glass rounded-2xl flex items-center justify-center neon-border">
            <motion.span
              key={unit.value}
              className="text-2xl sm:text-3xl font-extrabold text-white"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              {String(unit.value).padStart(2, "0")}
            </motion.span>
          </div>
          <span className="text-[10px] text-white/40 mt-2 font-medium uppercase tracking-wider">
            {unit.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function LimitedEdition() {
  const limitedProduct = products.find((p) => p.isLimitedEdition);
  if (!limitedProduct) return null;

  return (
    <section className="section-spacing section-padding relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-amber-900/10 via-surface-950 to-primary-900/10" />
        <motion.div
          className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-amber-500/5 rounded-full blur-[120px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 5, repeat: Infinity }}
        />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-12">
          <motion.span
            className="text-sm font-semibold text-amber-400 uppercase tracking-[0.2em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            ⚡ Exclusive Drop
          </motion.span>
          <AnimatedText
            text="Limited Edition"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mt-3 justify-center"
          />
        </div>

        <motion.div
          className="glass-card p-8 md:p-12 grid md:grid-cols-2 gap-8 items-center neon-border"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{
            borderImage: "linear-gradient(135deg, rgba(245, 158, 11, 0.4), rgba(59, 130, 246, 0.4)) 1",
          }}
        >
          {/* Image */}
          <motion.div
            className="relative aspect-square"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <Image
              src={limitedProduct.image}
              alt={limitedProduct.name}
              fill
              className="object-contain p-8 drop-shadow-2xl"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent rounded-2xl" />
          </motion.div>

          {/* Info */}
          <div className="flex flex-col gap-6">
            <div className="inline-flex">
              <span className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold uppercase tracking-wider">
                Only 500 Pairs
              </span>
            </div>
            <h3 className="text-3xl md:text-4xl font-extrabold text-white">
              {limitedProduct.name}
            </h3>
            <p className="text-white/40 leading-relaxed">{limitedProduct.description}</p>
            <span className="text-4xl font-extrabold gradient-text">
              ${limitedProduct.price}
            </span>

            {/* Countdown */}
            <div>
              <p className="text-xs text-white/40 uppercase tracking-wider mb-3 font-semibold">
                Drop Ends In
              </p>
              <CountdownTimer />
            </div>

            <MagneticButton className="btn-primary w-fit mt-2">
              🔥 Cop Now — Limited Stock
            </MagneticButton>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
