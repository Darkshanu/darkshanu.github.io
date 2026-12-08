"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ExternalLink, Sparkles, ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import { GITHUB_REPOS, GITHUB_URL } from "@/lib/siteConfig";
import AnimatedText from "@/components/ui/AnimatedText";

export default function DeveloperHub() {
  const featured = GITHUB_REPOS.filter((r) => r.featured);
  const others = GITHUB_REPOS.filter((r) => !r.featured);

  return (
    <section id="developer-resources" className="section-spacing section-padding relative overflow-hidden">
      <div className="absolute -top-24 left-1/3 w-[520px] h-[520px] bg-indigo-600/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-cyan-500/10 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10 space-y-10">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.span
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full glass border border-cyan-500/20 text-[11px] font-bold text-cyan-400 uppercase tracking-[0.2em]"
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
            >
              <FaGithub className="w-3.5 h-3.5" /> @Darkshanu Open Source
            </motion.span>
            <AnimatedText
              text="GitHub Agent Skills & Tools"
              className="text-3xl sm:text-4xl md:text-5xl font-extrabold mt-3 text-white"
            />
            <p className="text-sm text-white/60 max-w-2xl mt-2 leading-relaxed">
              Zero-dependency MCP Servers, open-standard <code className="text-cyan-300">SKILL.md</code> packs, AI RAG pipelines, and Injective telemetry nodes &mdash; open-source on GitHub.
            </p>
          </div>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl glass border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-white transition-all w-fit"
          >
            <FaGithub className="w-4 h-4" /> Explore All on GitHub <ArrowUpRight className="w-4 h-4 text-cyan-400" />
          </a>
        </div>

        {/* Flagship Bento Row */}
        <div className="grid md:grid-cols-2 gap-6">
          {featured.map((repo, idx) => (
            <motion.article
              key={repo.id}
              className="relative rounded-3xl p-7 glass-card border border-cyan-500/20 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-cyan-950/30 flex flex-col justify-between group hover:border-cyan-400/50 transition-all"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/20 text-[10px] font-bold text-cyan-300 uppercase tracking-wider">
                    <Sparkles className="w-3 h-3" /> {repo.badge}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {repo.stack.map((tech) => (
                      <span key={tech} className="px-2 py-0.5 rounded-md bg-white/5 text-[10px] font-mono text-white/70">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-extrabold text-white group-hover:text-cyan-300 transition-colors">
                    {repo.name}
                  </h3>
                  <p className="text-xs font-semibold text-blue-300/90 mt-1">{repo.tagline}</p>
                  <p className="text-xs sm:text-sm text-white/60 leading-relaxed mt-3">
                    {repo.description}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center gap-3">
                {repo.liveToolHref && (
                  <Link
                    href={repo.liveToolHref}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold inline-flex items-center gap-1.5 transition-all"
                  >
                    Launch Live Tool <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                )}
                <a
                  href={repo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl glass border border-white/10 hover:bg-white/10 text-xs font-semibold text-white/80 inline-flex items-center gap-1.5"
                >
                  <FaGithub className="w-3.5 h-3.5" /> View Source <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Remaining Open-Source Repos Bento Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {others.map((repo, idx) => (
            <motion.article
              key={repo.id}
              className="glass-card p-5 rounded-2xl border border-white/10 flex flex-col justify-between group hover:border-blue-400/30 transition-all"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-300 text-[9px] font-bold uppercase tracking-wider">
                    {repo.badge}
                  </span>
                  <FaGithub className="w-4 h-4 text-white/40 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors break-words">
                  {repo.name}
                </h3>
                <p className="text-[11px] text-white/55 leading-relaxed mt-2">
                  {repo.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between gap-2">
                {repo.liveToolHref ? (
                  <Link href={repo.liveToolHref} className="text-[11px] font-bold text-cyan-400 hover:underline">
                    Try Tool &rarr;
                  </Link>
                ) : (
                  <span className="text-[10px] font-mono text-white/40">{repo.stack.slice(0, 2).join(" · ")}</span>
                )}
                <a
                  href={repo.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${repo.name} on GitHub`}
                  className="p-1.5 rounded-lg glass hover:bg-white/10 text-white/60 hover:text-white"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
