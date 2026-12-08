"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, MessageSquare, Clock, Heart } from "lucide-react";
import { useState } from "react";
import { AnimatedText, Magnetic } from "@/components/Animations";

const posts = [
  {
    id: "post-1",
    title: "Frontier Agentic Workflows: LLM Orchestrations compared",
    category: "Comparisons",
    desc: "Vetting CrewAI vs AutoGen vs LangGraph. Propose structured role-based loops parameters and trace latency curves.",
    date: "July 19, 2026",
    readingTime: "8 min read",
    likes: 247,
    comments: 38,
    img: "🤖"
  },
  {
    id: "post-2",
    title: "Deploying Local Weights: Llama 3 on Consumer Hardware",
    category: "Tutorials",
    desc: "A comprehensive developer guide detailing quantization matrix options, VRAM allocations, and local inference benchmarks.",
    date: "July 15, 2026",
    readingTime: "12 min read",
    likes: 384,
    comments: 54,
    img: "💻"
  },
  {
    id: "post-3",
    title: "Prompt vs Fine-Tuning: Cost-Benefit Analysis in 2026",
    category: "AI News",
    desc: "Explore operational boundaries when scaling context templates versus building customized fine-tuned parameters.",
    date: "July 08, 2026",
    readingTime: "6 min read",
    likes: 189,
    comments: 19,
    img: "📈"
  }
];

export default function BlogSection() {
  const [likes, setLikes] = useState<Record<string, number>>({});

  const handleLike = (id: string) => {
    setLikes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  return (
    <section id="blog" className="section-spacing relative bg-slate-50/5 dark:bg-black/5">
      <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] bg-blue-600/5 blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-16 space-y-4">
          <motion.span
            className="text-xs font-bold text-blue-500 uppercase tracking-[0.25em]"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Insights & Guides
          </motion.span>
          <AnimatedText
            text="AI News & Editorial"
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold justify-center"
          />
        </div>

        {/* Blog layout grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {posts.map((post, idx) => {
            const hasLiked = !!likes[post.id];
            return (
              <motion.article
                key={post.id}
                className="glass p-6 flex flex-col justify-between group hover:border-blue-500/20 rounded-3xl transition-all duration-300 shadow-md"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                whileHover={{ y: -6 }}
              >
                <div>
                  {/* Card head */}
                  <div className="flex justify-between items-center mb-6">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-500/5 text-blue-600 dark:text-blue-400 border border-blue-500/10 text-[9px] font-bold uppercase tracking-wider">
                      {post.category}
                    </span>
                    <span className="text-[10px] opacity-40 font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> {post.readingTime}
                    </span>
                  </div>

                  {/* Icon illustration */}
                  <div className="w-full h-32 rounded-2xl bg-blue-50/5 border border-blue-500/10 flex items-center justify-center text-5xl mb-5 shadow-sm overflow-hidden">
                    <div className="group-hover:scale-110 transition-transform duration-500">
                      {post.img}
                    </div>
                  </div>

                  <h3 className="text-base sm:text-lg font-bold leading-snug group-hover:text-blue-500 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-xs opacity-60 leading-relaxed mt-2.5 line-clamp-3">
                    {post.desc}
                  </p>
                </div>

                {/* Footer and Interactive metrics */}
                <div className="mt-8 pt-4 border-t border-blue-500/5 flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                        hasLiked ? "text-rose-500" : "opacity-40 hover:opacity-100"
                      }`}
                      data-hoverable
                    >
                      <Heart className={`w-3.5 h-3.5 ${hasLiked ? "fill-rose-500 text-rose-500" : ""}`} /> 
                      {post.likes + (likes[post.id] || 0)}
                    </button>
                    <span className="flex items-center gap-1 text-[11px] opacity-40 font-semibold">
                      <MessageSquare className="w-3.5 h-3.5" /> {post.comments}
                    </span>
                  </div>
                  <Magnetic>
                    <a
                      href="/#blog"
                      className="flex items-center gap-0.5 text-xs font-bold text-blue-500 hover:text-blue-600"
                      data-hoverable
                    >
                      Read More <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </Magnetic>
                </div>

              </motion.article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
