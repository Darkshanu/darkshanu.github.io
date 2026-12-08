"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Heart, Share2, ExternalLink, Info, Award, CircleDot } from "lucide-react";
import { AiTool } from "@/data/aiTools";

interface AiToolCardProps {
  tool: AiTool;
  index: number;
}

export default function AiToolCard({ tool, index }: AiToolCardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [shareStatus, setShareStatus] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current || window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const rotateX = ((e.clientY - centerY) / (rect.height / 2)) * -10;
    const rotateY = ((e.clientX - centerX) / (rect.width / 2)) * 10;
    setTilt({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsFlipped(false);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(tool.visitUrl);
    setShareStatus(true);
    setTimeout(() => setShareStatus(false), 2000);
  };

  return (
    <motion.div
      ref={cardRef}
      className="perspective-1000 w-full"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transformStyle: "preserve-3d" }}
    >
      <motion.div
        className="relative w-full preserve-3d h-[380px]"
        animate={{
          rotateX: isFlipped ? 0 : tilt.x,
          rotateY: isFlipped ? 180 : tilt.y,
        }}
        transition={{ type: "spring", stiffness: isFlipped ? 220 : 400, damping: 28 }}
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* ===== FRONT SIDE ===== */}
        <div
          className="absolute inset-0 glass-card p-6 flex flex-col justify-between backface-hidden cursor-pointer"
          style={{ backfaceVisibility: "hidden" }}
          onClick={() => {
            window.open(tool.visitUrl, "_blank", "noopener,noreferrer");
          }}
        >
          {/* Badge & Rating row */}
          <div className="flex justify-between items-center">
            <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
              tool.pricing === "Free"
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : tool.pricing === "Freemium"
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
            }`}>
              {tool.pricing}
            </span>
            <div className="flex items-center gap-1.5 glass px-2.5 py-1 rounded-lg">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-bold text-white">{tool.rating.toFixed(2)}</span>
            </div>
          </div>

          {/* Logo & Identity */}
          <div className="flex items-start gap-4 mt-4">
            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl shadow-neon">
              {tool.logo}
            </div>
            <div>
              <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
                {tool.category}
              </span>
              <h3 className="text-lg font-bold text-white leading-tight mt-0.5">{tool.name}</h3>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-white/55 leading-relaxed line-clamp-3 mt-3 flex-grow">
            {tool.shortDescription}
          </p>

          {/* Save / Flip / Stats triggers */}
          <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-4">
            <span className="text-[11px] text-white/40 font-medium">
              {(tool.saves + (isSaved ? 1 : 0)).toLocaleString()} bookmarkers
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSaved(!isSaved);
                }}
                className={`w-9 h-9 rounded-xl glass flex items-center justify-center transition-colors ${
                  isSaved ? "text-rose-500 bg-rose-500/10 border-rose-500/30" : "text-white/60 hover:text-white"
                }`}
                data-hoverable
              >
                <Heart className={`w-4 h-4 ${isSaved ? "fill-rose-500" : ""}`} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsFlipped(true);
                }}
                className="px-3.5 h-9 rounded-xl glass hover:bg-white/10 flex items-center gap-1.5 text-xs text-white/60 hover:text-white font-semibold transition-all"
                data-hoverable
              >
                <Info className="w-3.5 h-3.5 text-blue-400" /> Specs
              </button>
            </div>
          </div>
        </div>

        {/* ===== BACK SIDE ===== */}
        <div
          className="absolute inset-0 glass-card p-6 flex flex-col justify-between backface-hidden"
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          {/* Back header */}
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-blue-400" /> Core Capabilities
            </h4>
            <button
              onClick={() => setIsFlipped(false)}
              className="w-7 h-7 rounded-lg glass hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white"
              data-hoverable
            >
              ✕
            </button>
          </div>

          {/* Detailed Features List */}
          <ul className="space-y-3 mt-4 flex-grow">
            {tool.features.map((feature, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-white/60">
                <CircleDot className="w-3.5 h-3.5 text-blue-400 mt-0.5 flex-shrink-0" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>

          {/* Action Row */}
          <div className="flex gap-2.5 mt-4 pt-4 border-t border-white/5">
            <button
              onClick={handleShare}
              className={`px-3 py-3 rounded-xl glass flex items-center justify-center text-xs font-semibold gap-1.5 min-w-[48px] ${
                shareStatus ? "text-emerald-400 bg-emerald-400/5 border-emerald-400/20" : "text-white/60 hover:text-white"
              }`}
              data-hoverable
            >
              {shareStatus ? "Copied" : <Share2 className="w-4 h-4" />}
            </button>
            <a
              href={tool.visitUrl}
              target="_blank"
              rel="noreferrer"
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-neon transition-all"
              data-hoverable
            >
              Visit Platform <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
