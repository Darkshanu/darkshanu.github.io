"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

interface MousePosition {
  x: number;
  y: number;
  normalizedX: number;
  normalizedY: number;
}

const MouseContext = createContext<MousePosition>({
  x: 0,
  y: 0,
  normalizedX: 0,
  normalizedY: 0,
});

export const useMousePosition = () => useContext(MouseContext);

export default function MouseProvider({ children }: { children: React.ReactNode }) {
  const [mouse, setMouse] = useState<MousePosition>({
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
  });
  const rafRef = useRef<number>(0);
  const targetRef = useRef({ x: 0, y: 0 });
  const currentRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const isTouchOrMobile =
      window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    if (isTouchOrMobile) return;

    const handleMouseMove = (e: MouseEvent) => {
      targetRef.current = { x: e.clientX, y: e.clientY };
    };

    const animate = () => {
      const lerp = 0.15;
      currentRef.current.x += (targetRef.current.x - currentRef.current.x) * lerp;
      currentRef.current.y += (targetRef.current.y - currentRef.current.y) * lerp;

      setMouse({
        x: currentRef.current.x,
        y: currentRef.current.y,
        normalizedX: (currentRef.current.x / window.innerWidth) * 2 - 1,
        normalizedY: (currentRef.current.y / window.innerHeight) * 2 - 1,
      });

      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return <MouseContext.Provider value={mouse}>{children}</MouseContext.Provider>;
}
