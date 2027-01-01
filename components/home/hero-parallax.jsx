"use client";

import { useEffect, useRef } from "react";

/**
 * Subtle vertical scroll parallax for hero showcase card (never flares horizontally).
 */
export default function HeroParallax({ children }) {
  const outerRef = useRef(null);

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let current = 0;
    let target = 0;
    let rafId = null;

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.05) {
        current = target;
        el.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
        rafId = null;
        return;
      }
      current += diff * 0.1;
      el.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const p = Math.max(0, Math.min(1, window.scrollY / 720));
      target = -p * 26;
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div ref={outerRef} className="will-change-transform">
      {children}
    </div>
  );
}
