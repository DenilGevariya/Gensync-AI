"use client";

import { useEffect, useRef } from "react";

/**
 * Hairline 2px top reading progress bar synced smoothly to page scroll.
 */
export default function ScrollProgressBar() {
  const barRef = useRef(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let current = 0;
    let target = 0;
    let rafId = null;

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.001) {
        current = target;
        bar.style.transform = `scaleX(${current})`;
        rafId = null;
        return;
      }
      current += diff * 0.14;
      bar.style.transform = `scaleX(${current})`;
      rafId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      target = Math.max(0, Math.min(1, window.scrollY / max));
      if (rafId === null) rafId = requestAnimationFrame(tick);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-16 z-40 h-[2px] w-full bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-600 will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
