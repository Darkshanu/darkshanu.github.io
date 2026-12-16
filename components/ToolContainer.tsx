"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Home, Star, Share2, Check } from "lucide-react";
import MouseProvider from "@/components/providers/MouseProvider";
import SmoothScrollProvider from "@/components/providers/SmoothScrollProvider";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Background from "@/components/Background";
import CustomCursor from "@/components/Cursor";
import StructuredData from "@/components/StructuredData";
import AdSlot from "@/components/AdSlot";
import { onlineUtilities } from "@/data/onlineUtilities";
import { getFavoriteToolSlugs, recordRecentTool, toggleFavoriteTool } from "@/lib/toolStorage";

// Import all tools
import ColorGradient from "@/tools/image/ColorGradient";
import ImageCompressor from "@/tools/image/ImageCompressor";
import ImageFormatConverter from "@/tools/image/ImageFormatConverter";
import AiImageStudioTool from "@/tools/image/AiImageStudioTool";

import PdfMetadataViewer from "@/tools/pdf/PdfMetadataViewer";
import TextToPdf from "@/tools/pdf/TextToPdf";
import PdfMergeSplit from "@/tools/pdf/PdfMergeSplit";

import WordCounter from "@/tools/text/WordCounter";
import CaseConverter from "@/tools/text/CaseConverter";
import DiffChecker from "@/tools/text/DiffChecker";
import SlugGenerator from "@/tools/text/SlugGenerator";
import AiTranslatorWriterTool from "@/tools/text/AiTranslatorWriterTool";

import MetaTagGenerator from "@/tools/seo/MetaTagGenerator";
import RobotsGenerator from "@/tools/seo/RobotsGenerator";

import AiChatAssistant from "@/tools/developer/AiChatAssistant";
import DeepSeekReasonerTool from "@/tools/developer/DeepSeekReasonerTool";
import PasswordGenerator from "@/tools/developer/PasswordGenerator";
import UuidGenerator from "@/tools/developer/UuidGenerator";
import JsonFormatter from "@/tools/developer/JsonFormatter";
import Base64Converter from "@/tools/developer/Base64Converter";
import HashGenerator from "@/tools/developer/HashGenerator";
import UrlEncoderDecoder from "@/tools/developer/UrlEncoderDecoder";
import HtmlEncoderDecoder from "@/tools/developer/HtmlEncoderDecoder";

import SpringPhysicsTool from "@/tools/developer/SpringPhysicsTool";
import KineticSvgTool from "@/tools/developer/KineticSvgTool";
import ShaderBackdropTool from "@/tools/developer/ShaderBackdropTool";
import Web3WalletAuditTool from "@/tools/developer/Web3WalletAuditTool";
import PromptTokenEstimator from "@/tools/developer/PromptTokenEstimator";
import RagChunkerTool from "@/tools/developer/RagChunkerTool";
import AiVideoStudioTool from "@/tools/developer/AiVideoStudioTool";

const toolComponents: Record<string, React.ComponentType> = {
  "color-gradient": ColorGradient,
  "image-compressor": ImageCompressor,
  "image-format": ImageFormatConverter,
  "ai-image-studio": AiImageStudioTool,

  "pdf-metadata": PdfMetadataViewer,
  "text-to-pdf": TextToPdf,
  "pdf-merge-split": PdfMergeSplit,

  "word-counter": WordCounter,
  "case-converter": CaseConverter,
  "diff-checker": DiffChecker,
  "slug-generator": SlugGenerator,
  "ai-translator-writer": AiTranslatorWriterTool,

  "meta-generator": MetaTagGenerator,
  "robots-generator": RobotsGenerator,

  "deepseek-reasoner": DeepSeekReasonerTool,
  "ai-chat": AiChatAssistant,
  "password-generator": PasswordGenerator,
  "uuid-generator": UuidGenerator,
  "json-formatter": JsonFormatter,
  "base64-converter": Base64Converter,
  "hash-generator": HashGenerator,
  "url-encoder-decoder": UrlEncoderDecoder,
  "html-encoder-decoder": HtmlEncoderDecoder,

  "spring-physics-studio": SpringPhysicsTool,
  "kinetic-svg-generator": KineticSvgTool,
  "shader-backdrop-lab": ShaderBackdropTool,
  "evm-wallet-auditor": Web3WalletAuditTool,
  "prompt-token-estimator": PromptTokenEstimator,
  "rag-chunker": RagChunkerTool,
  "ai-video-studio": AiVideoStudioTool,
};

interface ToolContainerProps {
  category: string;
  tool: string;
}

export default function ToolContainer({ category, tool }: ToolContainerProps) {
  const ActiveTool = toolComponents[tool];
  const [isFavorite, setIsFavorite] = useState(false);
  const [shared, setShared] = useState(false);

  const currentTool = onlineUtilities.find((u) => u.slug === tool);
  const siblingTools = onlineUtilities
    .filter((u) => u.categorySlug === category && u.slug !== tool)
    .slice(0, 6);

  useEffect(() => {
    if (currentTool) {
      recordRecentTool(tool);
    }
    setIsFavorite(getFavoriteToolSlugs().includes(tool));
  }, [tool, currentTool]);

  const handleToggleFavorite = () => {
    setIsFavorite(toggleFavoriteTool(tool));
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    const shareTitle = currentTool ? `${currentTool.name} — Darkshanu AI Studio` : "Darkshanu AI Studio";
    try {
      if (navigator.share) {
        await navigator.share({ title: shareTitle, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShared(true);
      setTimeout(() => setShared(false), 2000);
    } catch {
      // User cancelled share sheet
    }
  };

  return (
    <MouseProvider>
      <SmoothScrollProvider>
        <CustomCursor />
        <Background />
        <Navbar />
        <StructuredData category={category} tool={tool} />

        <main className="min-h-screen pt-20 sm:pt-28 pb-24 sm:pb-20 px-3 sm:px-6 max-w-7xl mx-auto flex flex-col justify-between">
          <div className="space-y-4 sm:space-y-6 w-full">
            {/* Navigation & Quick Actions Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-500/10 pb-3 sm:pb-4">
              <div className="flex items-center gap-3">
                <Link
                  href="/#playground"
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs font-bold text-slate-500 dark:text-slate-300 hover:text-blue-500 transition-colors"
                  data-hoverable
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>All Tools</span>
                </Link>
                <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-slate-400 capitalize">
                  <Link href="/" className="hover:text-blue-400 transition-colors">Home</Link>
                  <span>/</span>
                  <Link href={`/tools/${category}/`} className="text-blue-500 hover:underline">
                    {currentTool?.category || category}
                  </Link>
                  <span>/</span>
                  <span className="text-slate-600 dark:text-slate-300 font-bold">{currentTool?.name || tool.replace(/-/g, " ")}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleFavorite}
                  className={`px-3 py-2 rounded-xl glass border text-xs font-bold flex items-center gap-1.5 transition-colors ${isFavorite
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-500"
                      : "border-blue-500/10 text-slate-500 dark:text-slate-300 hover:text-amber-500"
                    }`}
                  aria-label={isFavorite ? "Remove from favorites" : "Save to favorites"}
                >
                  <Star className={`w-3.5 h-3.5 ${isFavorite ? "fill-amber-500" : ""}`} />
                  <span className="hidden xs:inline">{isFavorite ? "Saved" : "Save"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  className="px-3 py-2 rounded-xl glass border border-blue-500/10 text-xs font-bold text-slate-500 dark:text-slate-300 hover:text-blue-500 flex items-center gap-1.5 transition-colors"
                  aria-label="Share tool"
                >
                  {shared ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{shared ? "Copied" : "Share"}</span>
                </button>
              </div>
            </div>

            {/* 1-Tap Sibling Tools Strip (Great for switching on phones) */}
            {siblingTools.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex-shrink-0 pr-1">
                  Switch:
                </span>
                {siblingTools.map((sib) => (
                  <Link
                    key={sib.id}
                    href={`/tools/${sib.categorySlug}/${sib.slug}`}
                    className="flex-shrink-0 px-3 py-1.5 rounded-xl glass border border-blue-500/10 hover:border-blue-500/30 text-xs font-semibold transition-colors"
                  >
                    {sib.name}
                  </Link>
                ))}
              </div>
            )}

            {/* Semantic SEO Header for the Active Tool */}
            {currentTool && (
              <div className="space-y-1.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                  {currentTool.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 max-w-3xl">
                  {currentTool.description} Runs 100% locally inside your browser with zero uploads.
                </p>
              </div>
            )}

            {/* Sandbox Container */}
            <div className="glass p-4 sm:p-8 rounded-2xl sm:rounded-3xl border border-blue-500/15 shadow-2xl relative bg-white/40 dark:bg-slate-950/20 backdrop-blur-lg">
              {ActiveTool ? (
                <ActiveTool />
              ) : (
                <div className="py-20 text-center space-y-4">
                  <h3 className="text-lg font-bold">Tool Sandbox Not Found</h3>
                  <p className="text-xs text-slate-400">The requested tool does not exist or has been moved.</p>
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500 text-white text-xs font-bold"
                  >
                    <Home className="w-3.5 h-3.5" /> Return Home
                  </Link>
                </div>
              )}
            </div>

            <AdSlot />
          </div>
        </main>

        <Footer />
      </SmoothScrollProvider>
    </MouseProvider>
  );
}
