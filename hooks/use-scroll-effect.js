"use client";

import { useEffect } from "react";

/**
 * Smooth, zero-re-render scroll-linked progress hook.
 * Calls `onUpdate(easedProgress)` in [0, 1] using a damped requestAnimationFrame loop.
 * Stops looping as soon as the value settles (zero idle CPU).
 */
export function useScrollEffect(ref, onUpdate, options = {}) {
  const { startY = 0.92, endY = 0.25, damping = 0.085, ease = true } = options;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      onUpdate(1);
      return;
    }

    let current = 0;
    let target = 0;
    let rafId = null;
    let initialized = false;

    const computeTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const start = vh * startY;
      const end = vh * endY;
      const raw = (start - rect.top) / Math.max(1, start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      return ease ? clamped * clamped * (3 - 2 * clamped) : clamped;
    };

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.0015) {
        current = target;
        onUpdate(current);
        rafId = null;
        return;
      }
      current += diff * damping;
      onUpdate(current);
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = computeTarget();
      if (!initialized) {
        initialized = true;
        current = target;
        onUpdate(current);
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [ref, onUpdate, startY, endY, damping, ease]);
}
