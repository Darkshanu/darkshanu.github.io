"use client";

import { useMousePosition } from "@/components/providers/MouseProvider";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function CustomCursor() {
  const { x, y } = useMousePosition();
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isDesktopPointer =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.innerWidth >= 768;
    if (!isDesktopPointer) return;

    setEnabled(true);
    const handleMouseEnter = () => setIsVisible(true);
    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseDown = () => setIsClicking(true);
    const handleMouseUp = () => setIsClicking(false);

    document.addEventListener("mouseenter", handleMouseEnter);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("mouseup", handleMouseUp);

    const checkHoverable = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const hoverable = target.closest("a, button, [data-hoverable], input, textarea, select");
      setIsHovering(!!hoverable);
    };

    document.addEventListener("mousemove", checkHoverable);
    setIsVisible(true);

    return () => {
      document.removeEventListener("mouseenter", handleMouseEnter);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("mouseup", handleMouseUp);
      document.removeEventListener("mousemove", checkHoverable);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      {/* Main cursor dot */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9999] mix-blend-difference"
        animate={{
          x: x - 6,
          y: y - 6,
          scale: isClicking ? 0.8 : isHovering ? 1.5 : 1,
          opacity: isVisible ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 28 }}
      >
        <div className="w-3 h-3 bg-white rounded-full" />
      </motion.div>

      {/* Cursor ring */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9998]"
        animate={{
          x: x - 20,
          y: y - 20,
          scale: isClicking ? 0.9 : isHovering ? 1.8 : 1,
          opacity: isVisible ? 0.5 : 0,
        }}
        transition={{ type: "spring", stiffness: 150, damping: 20 }}
      >
        <div
          className="w-10 h-10 rounded-full border-2 border-blue-500"
          style={{
            boxShadow: isHovering
              ? "0 0 20px rgba(37, 99, 235, 0.4)"
              : "0 0 10px rgba(37, 99, 235, 0.2)",
          }}
        />
      </motion.div>

      {/* Cursor glow */}
      <motion.div
        className="fixed top-0 left-0 pointer-events-none z-[9997]"
        animate={{
          x: x - 100,
          y: y - 100,
          opacity: isVisible ? 0.15 : 0,
        }}
        transition={{ type: "spring", stiffness: 50, damping: 20 }}
      >
        <div
          className="w-[200px] h-[200px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(37, 99, 235, 0.4) 0%, transparent 70%)",
          }}
        />
      </motion.div>
    </>
  );
}
