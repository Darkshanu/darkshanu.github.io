"use client";

import { onlineUtilities, UtilityTool } from "@/data/onlineUtilities";

const RECENT_KEY = "toolnova-recent-tools";
const FAVORITES_KEY = "toolnova-favorite-tools";
const MAX_RECENT = 6;

export const POPULAR_TOOL_SLUGS = [
  "ai-video-studio",
  "deepseek-reasoner",
  "ai-image-studio",
  "ai-translator-writer",
  "ai-chat",
  "spring-physics-studio",
  "evm-wallet-auditor",
  "kinetic-svg-generator",
  "shader-backdrop-lab",
  "image-compressor",
  "pdf-merge-split",
];

function readSlugList(key: string): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeSlugList(key: string, slugs: string[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(slugs));
    window.dispatchEvent(new CustomEvent("toolnova:tools-updated"));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRecentToolSlugs(): string[] {
  return readSlugList(RECENT_KEY);
}

export function recordRecentTool(slug: string) {
  const existing = readSlugList(RECENT_KEY).filter((s) => s !== slug);
  writeSlugList(RECENT_KEY, [slug, ...existing].slice(0, MAX_RECENT));
}

export function getFavoriteToolSlugs(): string[] {
  return readSlugList(FAVORITES_KEY);
}

export function toggleFavoriteTool(slug: string): boolean {
  const existing = readSlugList(FAVORITES_KEY);
  const exists = existing.includes(slug);
  const next = exists ? existing.filter((s) => s !== slug) : [slug, ...existing];
  writeSlugList(FAVORITES_KEY, next);
  return !exists;
}

export function resolveToolsBySlug(slugs: string[]): UtilityTool[] {
  return slugs
    .map((slug) => onlineUtilities.find((t) => t.slug === slug))
    .filter((t): t is UtilityTool => Boolean(t));
}
