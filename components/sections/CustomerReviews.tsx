"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import AnimatedText from "@/components/ui/AnimatedText";
import { testimonials } from "@/data/products";
import { HiStar, HiChevronLeft, HiChevronRight } from "react-icons/hi";

export default function CustomerReviews() {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((prev) => (prev + 1) % testimonials.length);
  const prev = () => setCurrent((prev) => (prev - 1 + testimonials.length) % testimonials.length);

  return (
    <section id="reviews" className="section-spacing section-padding relative">
      <div className="absolute top-1/2 left-0 w-full h-[300px] -translate-y-1/2 bg-primary-600/3 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative">
        <div className="text-center mb-16">
          <motion.span
            className="text-sm font-semibold text-primary-400 uppercase tracking-[0.2em]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Testimonials
          </motion.span>
          <AnimatedText
            text="What Our Customers Say"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mt-3 justify-center"
          />
        </div>

        {/* Featured review */}
        <div className="max-w-3xl mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              className="glass-card p-8 md:p-12 text-center"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
            >
              {/* Avatar */}
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-xl font-bold mx-auto mb-6">
                {testimonials[current].avatar}
              </div>

              {/* Stars */}
              <div className="flex justify-center gap-1 mb-6">
                {[...Array(testimonials[current].rating)].map((_, i) => (
                  <HiStar key={i} className="w-5 h-5 text-amber-400" />
                ))}
              </div>

              {/* Quote */}
              <p className="text-lg md:text-xl text-white/70 leading-relaxed italic mb-8">
                &ldquo;{testimonials[current].text}&rdquo;
              </p>

              {/* Author */}
              <div>
                <p className="text-white font-bold">{testimonials[current].name}</p>
                <p className="text-sm text-primary-400">{testimonials[current].role}</p>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-center gap-4 mt-8">
            <motion.button
              className="w-12 h-12 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={prev}
              data-hoverable
            >
              <HiChevronLeft className="w-5 h-5" />
            </motion.button>

            <div className="flex gap-2">
              {testimonials.map((_, i) => (
                <button
                  key={i}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
                    i === current
                      ? "bg-primary-400 w-8"
                      : "bg-white/20 hover:bg-white/40"
                  }`}
                  onClick={() => setCurrent(i)}
                  data-hoverable
                />
              ))}
            </div>

            <motion.button
              className="w-12 h-12 rounded-xl glass flex items-center justify-center text-white/60 hover:text-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={next}
              data-hoverable
            >
              <HiChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </div>

        {/* Review cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-16">
          {testimonials.map((review, i) => (
            <motion.div
              key={review.id}
              className={`glass-card p-6 ${i === current ? "neon-border" : ""}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5 }}
              onClick={() => setCurrent(i)}
              data-hoverable
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white text-sm font-bold">
                  {review.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{review.name}</p>
                  <p className="text-[10px] text-white/40">{review.role}</p>
                </div>
              </div>
              <div className="flex gap-0.5 mb-2">
                {[...Array(review.rating)].map((_, i) => (
                  <HiStar key={i} className="w-3 h-3 text-amber-400" />
                ))}
              </div>
              <p className="text-xs text-white/50 line-clamp-3">{review.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
