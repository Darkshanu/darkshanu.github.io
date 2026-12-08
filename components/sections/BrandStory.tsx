"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import AnimatedText from "@/components/ui/AnimatedText";

export default function BrandStory() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [100, -100]);
  const y2 = useTransform(scrollYProgress, [0, 1], [50, -50]);
  const opacity = useTransform(scrollYProgress, [0, 0.3, 0.7, 1], [0, 1, 1, 0]);

  const milestones = [
    { year: "2020", title: "The Vision", desc: "Founded with a mission to redefine premium footwear through technology and design." },
    { year: "2022", title: "Breaking Ground", desc: "Launched AeroVolt cushioning system — our revolutionary comfort technology." },
    { year: "2024", title: "Going Global", desc: "Expanded to 40+ countries with over 500K happy customers worldwide." },
    { year: "2026", title: "The Future", desc: "Introducing AI-driven personalized fit technology and sustainable materials." },
  ];

  return (
    <section ref={sectionRef} className="section-spacing section-padding relative overflow-hidden">
      {/* Parallax background elements */}
      <motion.div
        className="absolute top-20 right-20 w-[300px] h-[300px] bg-primary-600/10 rounded-full blur-[100px]"
        style={{ y: y1 }}
      />
      <motion.div
        className="absolute bottom-20 left-20 w-[200px] h-[200px] bg-neon-blue/10 rounded-full blur-[80px]"
        style={{ y: y2 }}
      />

      <div className="max-w-7xl mx-auto relative">
        <motion.div className="text-center mb-20" style={{ opacity }}>
          <motion.span
            className="text-sm font-semibold text-primary-400 uppercase tracking-[0.2em]"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            Our Journey
          </motion.span>
          <AnimatedText
            text="The SoleVault Story"
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mt-3 justify-center"
          />
          <motion.p
            className="text-white/40 mt-6 max-w-2xl mx-auto text-lg leading-relaxed"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >
            From a garage startup to a global premium brand. We believe every
            step should feel extraordinary.
          </motion.p>
        </motion.div>

        {/* Timeline */}
        <div className="relative">
          {/* Center line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary-500/30 to-transparent hidden md:block" />

          <div className="flex flex-col gap-16">
            {milestones.map((milestone, i) => (
              <motion.div
                key={milestone.year}
                className={`flex items-center gap-8 md:gap-16 ${
                  i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                } flex-col md:flex-row`}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
              >
                <div className={`flex-1 ${i % 2 === 0 ? "md:text-right" : "md:text-left"} text-center md:text-left`}>
                  <span className="text-5xl md:text-6xl font-extrabold gradient-text-blue">
                    {milestone.year}
                  </span>
                </div>

                {/* Center dot */}
                <div className="relative hidden md:block">
                  <motion.div
                    className="w-4 h-4 bg-primary-500 rounded-full"
                    whileInView={{ scale: [0, 1.3, 1] }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.15 + 0.3 }}
                  />
                  <div className="absolute inset-0 bg-primary-500 rounded-full animate-ping opacity-20" />
                </div>

                <div className="flex-1">
                  <div className="glass-card p-6">
                    <h3 className="text-xl font-bold text-white mb-2">{milestone.title}</h3>
                    <p className="text-sm text-white/40 leading-relaxed">{milestone.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
