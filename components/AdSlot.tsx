"use client";

import React, { useEffect } from "react";
import { ADSENSE_CLIENT_ID, ADSENSE_TOOL_SLOT_ID } from "@/lib/siteConfig";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

interface AdSlotProps {
  slotId?: string;
  format?: "auto" | "horizontal" | "rectangle";
  className?: string;
}

/**
 * Policy-safe responsive Google AdSense slot.
 * Renders nothing until ADSENSE_CLIENT_ID is set in lib/siteConfig.ts,
 * ensuring zero empty ad boxes during AdSense site review.
 */
export default function AdSlot({
  slotId,
  format = "auto",
  className = "",
}: AdSlotProps) {
  const activeClient = ADSENSE_CLIENT_ID.trim();
  const activeSlot = (slotId || ADSENSE_TOOL_SLOT_ID).trim();

  useEffect(() => {
    if (!activeClient || !activeSlot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // Ignore duplicate push on hot navigation
    }
  }, [activeClient, activeSlot]);

  if (!activeClient || !activeSlot) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`my-6 rounded-2xl border border-white/10 bg-black/20 p-3 text-center ${className}`}
    >
      <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">
        Sponsored
      </div>
      <ins
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={activeClient}
        data-ad-slot={activeSlot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
