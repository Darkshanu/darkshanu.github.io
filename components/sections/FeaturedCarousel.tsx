"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import Image from "next/image";
import { products } from "@/data/products";
import { HiStar } from "react-icons/hi";

export default function FeaturedCarousel() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const featuredProducts = [...products, ...products]; // duplicate for seamless loop

  return (
    <section ref={ref} className="section-spacing overflow-hidden relative">
      {/* Background glow */}
      <div className="absolute top-1/2 left-0 w-full h-[300px] -translate-y-1/2 bg-primary-600/3 blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto section-padding mb-12">
        <motion.span
          className="text-sm font-semibold text-primary-400 uppercase tracking-[0.2em]"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
        >
          Featured
        </motion.span>
        <motion.h2
          className="text-4xl sm:text-5xl font-extrabold mt-3 gradient-text"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.1 }}
        >
          Editor&apos;s Picks
        </motion.h2>
      </div>

      {/* Scrolling row */}
      <div className="relative group">
        {/* Gradient fade edges */}
        <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-surface-950 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-surface-950 to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex gap-6 w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            x: { duration: 30, repeat: Infinity, ease: "linear" },
          }}
          whileHover={{ animationPlayState: "paused" }}
          style={{ animationPlayState: "running" }}
        >
          {featuredProducts.map((product, i) => (
            <motion.div
              key={`${product.id}-${i}`}
              className="flex-shrink-0 w-[300px] glass-card p-4 group/card"
              whileHover={{ scale: 1.03, y: -8 }}
              transition={{ type: "spring", stiffness: 300 }}
              data-hoverable
            >
              <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-gradient-to-br from-white/5 to-white/[0.02] mb-4">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-contain p-4 group-hover/card:scale-110 transition-transform duration-500"
                  sizes="300px"
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-primary-400 font-semibold uppercase tracking-wider">
                    {product.brand}
                  </p>
                  <h3 className="text-sm font-bold text-white mt-0.5">{product.name}</h3>
                  <div className="flex items-center gap-1 mt-1">
                    <HiStar className="w-3 h-3 text-amber-400" />
                    <span className="text-xs text-white/50">{product.rating}</span>
                  </div>
                </div>
                <span className="text-lg font-bold text-white">${product.price}</span>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
