"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Grid, Search, Bot, Menu, X, Star, Clock, Sparkles, ArrowRight } from "lucide-react";
import { onlineUtilities, utilityCategories } from "@/data/onlineUtilities";
import {
  POPULAR_TOOL_SLUGS,
  getFavoriteToolSlugs,
  getRecentToolSlugs,
  resolveToolsBySlug,
} from "@/lib/toolStorage";

interface MobileNavBarProps {
  onOpenSearch: () => void;
  onOpenMenu: () => void;
}

export default function MobileNavBar({ onOpenSearch, onOpenMenu }: MobileNavBarProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const [favoriteSlugs, setFavoriteSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      setRecentSlugs(getRecentToolSlugs());
      setFavoriteSlugs(getFavoriteToolSlugs());
    };
    sync();
    window.addEventListener("toolnova:tools-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("toolnova:tools-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const recentTools = resolveToolsBySlug(recentSlugs);
  const favoriteTools = resolveToolsBySlug(favoriteSlugs);
  const popularTools = resolveToolsBySlug(POPULAR_TOOL_SLUGS);

  const categoryTools =
    activeCategory === "All"
      ? onlineUtilities
      : onlineUtilities.filter((t) => t.category === activeCategory);

  const isHome = pathname === "/";
  const isAiChat = pathname === "/tools/developer/ai-chat";

  return (
    <>
      {/* Thumb-friendly Bottom Navigation Bar (Mobile & Tablet) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 glass-strong border-t border-blue-500/15 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.2)]"
      >
        <div className="grid grid-cols-5 h-16 max-w-md mx-auto px-1">
          <Link
            href="/"
            onClick={() => setDrawerOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
              isHome && !drawerOpen ? "text-blue-500" : "opacity-70 hover:opacity-100"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>Home</span>
          </Link>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
              drawerOpen ? "text-blue-500" : "opacity-70 hover:opacity-100"
            }`}
          >
            <Grid className="w-5 h-5" />
            <span>All Tools</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenSearch();
            }}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold"
          >
            <div className="w-10 h-10 -mt-3 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Search className="w-5 h-5" />
            </div>
            <span className="text-blue-500 font-bold">Search</span>
          </button>

          <Link
            href="/tools/developer/ai-chat"
            onClick={() => setDrawerOpen(false)}
            className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
              isAiChat && !drawerOpen ? "text-blue-500" : "opacity-70 hover:opacity-100"
            }`}
          >
            <Bot className="w-5 h-5" />
            <span>AI Chat</span>
          </Link>

          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              onOpenMenu();
            }}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold opacity-70 hover:opacity-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
            <span>Menu</span>
          </button>
        </div>
      </nav>

      {/* Quick Tools Bottom Sheet Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/50 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />

            <motion.div
              className="relative z-10 glass-strong rounded-t-3xl border-t border-blue-500/20 max-h-[82dvh] flex flex-col overflow-hidden bg-[var(--color-bg-secondary)]"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
            >
              {/* Sheet Handle & Header */}
              <div className="px-5 pt-3 pb-3 border-b border-blue-500/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <h3 className="text-sm font-bold">Quick Tool Launcher</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="w-9 h-9 rounded-xl glass flex items-center justify-center"
                  aria-label="Close quick tools"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="overflow-y-auto px-4 py-4 space-y-5 pb-8">
                {/* Favorites */}
                {favoriteTools.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-500">
                      <Star className="w-3.5 h-3.5 fill-amber-500" /> Saved Favorites
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {favoriteTools.map((tool) => (
                        <Link
                          key={`fav-${tool.id}`}
                          href={`/tools/${tool.categorySlug}/${tool.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="p-3 rounded-2xl glass border border-amber-500/20 flex items-center justify-between gap-2 active:scale-[0.98] transition-transform"
                        >
                          <span className="text-xs font-semibold line-clamp-1">{tool.name}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recently Used */}
                {recentTools.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-500">
                      <Clock className="w-3.5 h-3.5" /> Recently Used
                    </div>
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                      {recentTools.map((tool) => (
                        <Link
                          key={`recent-${tool.id}`}
                          href={`/tools/${tool.categorySlug}/${tool.slug}`}
                          onClick={() => setDrawerOpen(false)}
                          className="flex-shrink-0 px-3.5 py-2.5 rounded-xl glass border border-blue-500/15 text-xs font-semibold active:scale-95 transition-transform"
                        >
                          {tool.name}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular 1-Tap Tools */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Popular Phone Tools
                  </div>
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {popularTools.map((tool) => (
                      <Link
                        key={`pop-${tool.id}`}
                        href={`/tools/${tool.categorySlug}/${tool.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="flex-shrink-0 px-3.5 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-500 dark:text-blue-400 text-xs font-bold active:scale-95 transition-transform"
                      >
                        {tool.name}
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Browse by Category */}
                <div className="space-y-3">
                  <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                    {["All", ...utilityCategories].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setActiveCategory(cat)}
                        className={`flex-shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                          activeCategory === cat
                            ? "bg-blue-500 text-white"
                            : "glass border border-blue-500/10 opacity-75"
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {categoryTools.map((tool) => (
                      <Link
                        key={tool.id}
                        href={`/tools/${tool.categorySlug}/${tool.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="p-3.5 rounded-2xl glass border border-blue-500/10 flex items-center justify-between gap-3 active:scale-[0.99] transition-transform"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{tool.name}</p>
                          <p className="text-[11px] text-slate-400 truncate">{tool.category}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-blue-500 flex-shrink-0" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
