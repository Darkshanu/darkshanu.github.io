"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import AnimatedText from "@/components/ui/AnimatedText";
import FlipCard from "@/components/product/FlipCard";
import { products, categories } from "@/data/products";

export default function ProductSection() {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter((p) => p.category === activeCategory);

  return (
    <section id="products" className="section-spacing section-padding relative">
      {/* Background accent */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary-600/5 blur-[150px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        {/* Section header */}
        <div className="text-center mb-16">
          <motion.span
            className="text-sm font-semibold text-primary-400 uppercase tracking-[0.2em]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Our Collection
          </motion.span>
          <AnimatedText
            text="Premium Footwear"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mt-3 justify-center"
          />
          <motion.p
            className="text-white/40 mt-4 max-w-lg mx-auto"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            Explore our curated selection of premium sneakers designed for
            performance, style, and comfort.
          </motion.p>
        </div>

        {/* Category filter */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-12"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
        >
          {categories.map((cat) => (
            <button
              key={cat.name}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                activeCategory === cat.name
                  ? "bg-primary-500 text-white shadow-neon"
                  : "glass text-white/60 hover:text-white hover:border-primary-500/30"
              }`}
              onClick={() => setActiveCategory(cat.name)}
              data-hoverable
            >
              <span className="mr-1.5">{cat.icon}</span>
              {cat.name}
              <span className="ml-1.5 text-[10px] opacity-60">({cat.count})</span>
            </button>
          ))}
        </motion.div>

        {/* Product grid */}
        <motion.div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
          layout
        >
          {filteredProducts.map((product, index) => (
            <motion.div
              key={product.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <FlipCard product={product} index={index} />
            </motion.div>
          ))}
        </motion.div>

        {/* View all button */}
        <motion.div
          className="flex justify-center mt-12"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <button
            className="btn-secondary text-sm"
            data-hoverable
          >
            View All Products →
          </button>
        </motion.div>
      </div>
    </section>
  );
}
