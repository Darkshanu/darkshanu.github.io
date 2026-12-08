"use client";

import { motion } from "framer-motion";
import { Calendar, ArrowUpRight, Cpu, Laptop, Shield } from "lucide-react";
import AnimatedText from "@/components/ui/AnimatedText";

const articles = [
  {
    id: 1,
    category: "AI models",
    icon: Cpu,
    title: "Understanding Frontier Reasoning: Next-gen LLMs explained",
    desc: "A technical walkthrough detailing how deep-reasoning systems self-correct coding errors in real-time.",
    date: "July 18, 2026",
    readTime: "5 min read",
    color: "text-blue-400 bg-blue-500/10"
  },
  {
    id: 2,
    category: "Security",
    icon: Shield,
    title: "Client-Side Cryptography in Modern Web Sandboxes",
    desc: "Why keeping developer utilities isolated on the client side increases data compliance and reduces latency.",
    date: "July 12, 2026",
    readTime: "7 min read",
    color: "text-indigo-400 bg-indigo-500/10"
  },
  {
    id: 3,
    category: "Hardware",
    icon: Laptop,
    title: "Quantum Node Computing: Preparing for the next shift",
    desc: "An editorial examining how local devices are accelerating lightweight neural architectures.",
    date: "June 29, 2026",
    readTime: "4 min read",
    color: "text-cyan-400 bg-cyan-500/10"
  }
];

export default function LatestNews() {
  return (
    <section className="section-spacing section-padding relative">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Block */}
        <div className="text-center mb-16">
          <motion.span
            className="text-xs font-bold text-blue-400 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Editorial Desk
          </motion.span>
          <AnimatedText
            text="Latest Insights & Logs"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-3 justify-center text-white"
          />
        </div>

        {/* Grid of articles */}
        <div className="grid md:grid-cols-3 gap-6">
          {articles.map((article, idx) => {
            const Icon = article.icon;
            return (
              <motion.article
                key={article.id}
                className="glass-card p-6 flex flex-col justify-between group hover:border-blue-500/20"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                whileHover={{ y: -8 }}
              >
                <div>
                  {/* Category icon */}
                  <div className="flex items-center justify-between">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${article.color}`}>
                      <Icon className="w-3.5 h-3.5" /> {article.category}
                    </span>
                    <span className="text-[11px] text-white/30 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> {article.date}
                    </span>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug mt-5 group-hover:text-blue-400 transition-colors">
                    {article.title}
                  </h3>
                  <p className="text-sm text-white/50 leading-relaxed mt-3 line-clamp-3">
                    {article.desc}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-6">
                  <span className="text-xs font-medium text-white/30">{article.readTime}</span>
                  <a
                    href="#"
                    className="flex items-center gap-1 text-xs font-bold text-blue-400 group-hover:text-blue-300 transition-colors"
                    data-hoverable
                  >
                    Read article <ArrowUpRight className="w-4 h-4 transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
