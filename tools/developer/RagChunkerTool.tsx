"use client";

import React, { useMemo, useState } from "react";
import { Search, Layers, Sparkles } from "lucide-react";

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((w) => w.length > 1);
}

export default function RagChunkerTool() {
  const [documentText, setDocumentText] = useState(
    "Darkshanu builds open-source MCP servers and Agent Skills for Claude Code, Cursor, Gemini CLI, and Antigravity.\n\n" +
      "web3-agent-skills performs read-only EVM wallet audits, ERC-20 token safety and unlimited allowance checks, EIP-1167 and ERC-1967 proxy inspection, and Injective Mainnet telemetry.\n\n" +
      "motion-graphics-skills solves exact RK4 spring physics, compiles Bodymovin v5.9.0 Lottie JSON, generates 60fps kinetic SVGs, and creates GLSL WebGL2 shader backdrops."
  );
  const [query, setQuery] = useState("ERC-20 allowance proxy audit");
  const [chunkSize, setChunkSize] = useState(180);
  const [overlap, setOverlap] = useState(30);

  const chunks = useMemo(() => {
    const clean = documentText.trim();
    if (!clean) return [];
    const safeStep = Math.max(20, chunkSize - Math.min(overlap, chunkSize - 20));
    const list: { index: number; text: string; score: number }[] = [];
    for (let i = 0; i < clean.length; i += safeStep) {
      const slice = clean.slice(i, i + chunkSize).trim();
      if (slice) {
        list.push({ index: list.length + 1, text: slice, score: 0 });
      }
      if (i + chunkSize >= clean.length) break;
    }

    const qTokens = new Set(tokenize(query));
    if (qTokens.size === 0) return list;

    return list
      .map((c) => {
        const cTokens = tokenize(c.text);
        if (cTokens.length === 0) return c;
        let hits = 0;
        for (const t of cTokens) {
          if (qTokens.has(t)) hits++;
        }
        const score = Number(((hits / Math.sqrt(cTokens.length)) * 10).toFixed(2));
        return { ...c, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [documentText, query, chunkSize, overlap]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2 text-xs text-blue-400 font-semibold">
        <Sparkles className="w-4 h-4" />
        <span>Local Browser RAG Chunker &amp; Lexical Relevance Scorer (Inspired by Darkshanu/ai-rag-knowledge-assistant)</span>
      </div>

      <textarea
        rows={5}
        value={documentText}
        onChange={(e) => setDocumentText(e.target.value)}
        placeholder="Paste knowledge base document text..."
        className="w-full rounded-2xl bg-black/40 border border-white/10 p-4 text-sm text-white focus:outline-none focus:border-blue-500"
      />

      <div className="grid sm:grid-cols-3 gap-3">
        <div className="sm:col-span-1 glass p-3.5 rounded-2xl border border-white/10">
          <div className="text-[10px] opacity-50 uppercase mb-1">Chunk Size ({chunkSize} chars)</div>
          <input
            type="range"
            min={80}
            max={600}
            step={20}
            value={chunkSize}
            onChange={(e) => setChunkSize(Number(e.target.value))}
            className="w-full accent-blue-500"
          />
        </div>
        <div className="sm:col-span-1 glass p-3.5 rounded-2xl border border-white/10">
          <div className="text-[10px] opacity-50 uppercase mb-1">Overlap ({overlap} chars)</div>
          <input
            type="range"
            min={0}
            max={120}
            step={10}
            value={overlap}
            onChange={(e) => setOverlap(Number(e.target.value))}
            className="w-full accent-cyan-500"
          />
        </div>
        <div className="sm:col-span-1 glass p-3.5 rounded-2xl border border-white/10 flex items-center gap-2">
          <Search className="w-4 h-4 text-cyan-400 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Retrieval query..."
            className="w-full bg-transparent text-xs text-white focus:outline-none"
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="text-xs font-bold text-white/70 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-400" />
          Ranked Chunks ({chunks.length})
        </div>
        {chunks.map((c) => (
          <div
            key={c.index}
            className={`p-4 rounded-2xl border transition-all ${
              c.score > 0
                ? "glass border-cyan-500/30 bg-cyan-950/10"
                : "glass border-white/10 opacity-75"
            }`}
          >
            <div className="flex justify-between items-center mb-1.5 text-[11px]">
              <span className="font-bold text-blue-400">Chunk #{c.index}</span>
              <span className="font-mono text-emerald-400">Score: {c.score}</span>
            </div>
            <p className="text-xs text-white/80 leading-relaxed">{c.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
