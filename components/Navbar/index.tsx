"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Menu, X, ChevronDown, Layers, Wrench, Moon, Sun, ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Magnetic } from "@/components/Animations";
import { useMousePosition } from "@/components/providers/MouseProvider";
import { useScrollDirection } from "@/hooks/useScrollDirection";
import { onlineUtilities } from "@/data/onlineUtilities";
import { aiTools } from "@/data/aiTools";
import MobileNavBar from "@/components/MobileNavBar";
import { POPULAR_TOOL_SLUGS, resolveToolsBySlug } from "@/lib/toolStorage";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMegaMenu, setActiveMegaMenu] = useState<"ai" | "utilities" | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const pathname = usePathname();
  const { normalizedX, normalizedY } = useMousePosition();
  const scrollDirection = useScrollDirection();
  const isHidden = scrollDirection === "down" && scrolled;
  
  const filteredUtilities = searchQuery.trim() === "" ? [] : onlineUtilities.filter(
    (tool) =>
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAiTools = searchQuery.trim() === "" ? [] : aiTools.filter(
    (tool) =>
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.shortDescription.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll);
    
    // Check local storage or document theme on mount
    const savedTheme = localStorage.getItem("toolnova-theme");
    if (savedTheme === "light") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light-mode");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light-mode");
    }

    const handleOpenSearch = () => setSearchOpen(true);
    window.addEventListener("toolnova:open-search", handleOpenSearch);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("toolnova:open-search", handleOpenSearch);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("toolnova-theme", newTheme);
    if (newTheme === "light") {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light-mode");
    } else {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light-mode");
    }
  };

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "AI Agent", href: "/studio/" },
    { name: "AI Video Studio", href: "/tools/web3-motion/ai-video-studio/" },
    { name: "DeepSeek R1", href: "/tools/developer/deepseek-reasoner/" },
    { name: "AI Image Studio", href: "/tools/image/ai-image-studio/" },
    { name: "All 30 Tools", href: "/#playground" },
    { name: "Android APK", href: "/#featured-video-studio" }
  ];

  return (
    <>
      <motion.header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "glass-strong shadow-lg py-3" : "py-6 bg-transparent"
        }`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: isHidden ? -100 : 0, opacity: isHidden ? 0 : 1 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between">
          {/* Logo */}
          <motion.div
            style={{ x: normalizedX * 5, y: normalizedY * 5 }}
            className="flex animate-fade-in"
          >
            <Link href="/" className="flex items-center gap-3 group" data-hoverable>
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center shadow-md">
                  <Layers className="w-5 h-5 text-white animate-pulse" />
                </div>
                <div className="absolute inset-0 rounded-xl bg-blue-500 blur-lg opacity-40 group-hover:opacity-75 transition-opacity" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-wider flex items-center gap-1">
                  Darkshanu<span className="text-blue-500">Hub</span>
                </span>
                <span className="text-[9px] uppercase tracking-[0.22em] opacity-50">AI Studio &middot; Open Source</span>
              </div>
            </Link>
          </motion.div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="hover-underline text-sm font-medium transition-colors text-glow whitespace-nowrap"
                data-hoverable
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Right Action panel */}
          <div className="flex items-center gap-4">
            {/* Search Trigger */}
            <Magnetic>
              <button
                onClick={() => setSearchOpen(true)}
                className="w-10 h-10 rounded-xl glass hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
                data-hoverable
              >
                <Search className="w-4 h-4" />
              </button>
            </Magnetic>

            {/* Dark / Light Toggle */}
            <Magnetic>
              <button
                onClick={toggleTheme}
                className="w-10 h-10 rounded-xl glass hover:bg-black/5 dark:hover:bg-white/10 flex items-center justify-center transition-colors"
                data-hoverable
              >
                {theme === "dark" ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4 text-blue-600" />}
              </button>
            </Magnetic>

            {/* GitHub Profile CTA */}
            <Magnetic>
              <a
                href="https://github.com/Darkshanu"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden md:flex px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-xs tracking-wide uppercase shadow transition-all duration-300 hover:scale-[1.02]"
                data-hoverable
              >
                @Darkshanu
              </a>
            </Magnetic>

            {/* Mobile Drawer Trigger */}
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl glass flex items-center justify-center"
              data-hoverable
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="fixed inset-0 z-50 glass-strong lg:hidden flex flex-col justify-between p-6 overflow-y-auto bg-[var(--color-bg-primary)]/95"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <span className="text-xl font-bold">Darkshanu<span className="text-blue-500"> AI</span></span>
                <button
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 rounded-xl glass flex items-center justify-center"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex flex-col gap-3">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="text-lg font-semibold py-2.5 px-3 rounded-xl hover:bg-blue-500/10 hover:text-blue-500 transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>
            </div>

            <div className="border-t border-blue-500/10 pt-5 mt-6 pb-4">
              <Link
                href="/#contact"
                onClick={() => setMobileOpen(false)}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-center block"
              >
                Submit Tool
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Overlay Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-start justify-center pt-4 sm:pt-20 px-3 sm:px-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Modal backdrop */}
            <div className="absolute inset-0 bg-black/50 backdrop-blur-md" onClick={() => { setSearchOpen(false); setSearchQuery(""); }} />

            {/* Modal Box */}
            <motion.div
              className="relative w-full max-w-2xl glass-strong p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-blue-500/20 shadow-2xl z-10 bg-[var(--color-bg-secondary)]/95 backdrop-blur-xl"
              initial={{ y: -30, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -30, scale: 0.97 }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
            >
              <div className="flex items-center gap-3 border-b border-blue-500/10 pb-3.5 mb-4">
                <Search className="w-5 h-5 text-blue-500 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Search any tool (DeepSeek, Qwen, Video, Image, PDF)..."
                  className="w-full bg-transparent border-none outline-none text-base sm:text-lg text-[var(--color-text-primary)] placeholder-slate-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <button
                  onClick={() => { setSearchOpen(false); setSearchQuery(""); }}
                  className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-xl text-slate-400"
                  aria-label="Close search"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[60dvh] overflow-y-auto space-y-4 pr-1">
                {searchQuery.trim() === "" ? (
                  <>
                    <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Quick Open</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                      {resolveToolsBySlug(POPULAR_TOOL_SLUGS).map((tool) => (
                        <Link
                          key={`quick-${tool.id}`}
                          href={`/tools/${tool.categorySlug}/${tool.slug}`}
                          onClick={() => {
                            setSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="p-3 rounded-xl glass border border-blue-500/10 hover:border-blue-500/30 flex items-center justify-between gap-2 transition-colors"
                        >
                          <span className="text-sm font-semibold truncate">{tool.name}</span>
                          <span className="text-[10px] text-blue-500 font-bold uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded flex-shrink-0">
                            {tool.category}
                          </span>
                        </Link>
                      ))}
                    </div>

                    <p className="text-xs text-slate-400 mb-2 uppercase tracking-wider font-bold">Suggested Searches</p>
                    <div className="flex flex-wrap gap-2">
                      {["DeepSeek R1", "Qwen", "AI Video Studio", "AI Image", "Hinglish Writer", "PDF Merge"].map((item) => (
                        <button
                          key={item}
                          onClick={() => {
                            setSearchQuery(item);
                          }}
                          className="px-3.5 py-2 rounded-xl bg-blue-500/10 hover:bg-blue-500/15 border border-blue-500/15 text-sm font-semibold transition-colors"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {filteredUtilities.length > 0 && (
                      <div>
                        <p className="text-xs text-blue-400 mb-2 uppercase tracking-wider font-bold">Utility Tools ({filteredUtilities.length})</p>
                        <div className="grid gap-2">
                          {filteredUtilities.map((tool) => (
                            <Link
                              key={tool.id}
                              href={`/tools/${tool.categorySlug}/${tool.slug}`}
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="p-3.5 rounded-xl glass hover:bg-blue-500/10 border border-blue-500/10 hover:border-blue-500/30 flex justify-between items-center gap-3 transition-colors"
                            >
                              <div className="min-w-0">
                                <h5 className="text-sm font-semibold truncate">{tool.name}</h5>
                                <p className="text-xs text-slate-400 line-clamp-1">{tool.description}</p>
                              </div>
                              <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider bg-blue-500/10 px-2 py-0.5 rounded flex-shrink-0">
                                {tool.category}
                              </span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {filteredAiTools.length > 0 && (
                      <div className="pt-2">
                        <p className="text-xs text-indigo-400 mb-2 uppercase tracking-wider font-bold">AI Platform Directory ({filteredAiTools.length})</p>
                        <div className="grid gap-2">
                          {filteredAiTools.map((tool) => (
                            <a
                              key={tool.id}
                              href={tool.visitUrl}
                              target="_blank"
                              rel="noreferrer"
                              onClick={() => {
                                setSearchOpen(false);
                                setSearchQuery("");
                              }}
                              className="p-3.5 rounded-xl glass hover:bg-indigo-500/10 border border-indigo-500/10 hover:border-indigo-500/30 flex justify-between items-center gap-3 transition-colors"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-sm">{tool.logo}</span>
                                  <h5 className="text-sm font-semibold truncate">{tool.name}</h5>
                                </div>
                                <p className="text-xs text-slate-400 line-clamp-1">{tool.shortDescription}</p>
                              </div>
                              <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider bg-indigo-500/10 px-2 py-0.5 rounded flex-shrink-0">
                                {tool.category}
                              </span>
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {filteredUtilities.length === 0 && filteredAiTools.length === 0 && (
                      <div className="py-8 text-center text-slate-400 text-sm">
                        No results found for "{searchQuery}"
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <MobileNavBar
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMenu={() => setMobileOpen(true)}
      />
    </>
  );
}
