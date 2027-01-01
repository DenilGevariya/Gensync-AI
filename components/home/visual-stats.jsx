"use client";

import { useCallback, useRef } from "react";
import { useScrollEffect } from "@/hooks/use-scroll-effect";

export default function VisualStats() {
  const sectionRef = useRef(null);
  const indRef = useRef(null);
  const promptRef = useRef(null);
  const satRef = useRef(null);
  const arcRef = useRef(null);
  const waveRef = useRef(null);
  const distRef = useRef(null);

  const onProgress = useCallback((p) => {
    if (indRef.current) indRef.current.textContent = `${Math.round(50 * p)}+`;
    if (promptRef.current) {
      promptRef.current.textContent = `${Math.round(1000 * p).toLocaleString()}+`;
    }
    if (satRef.current) satRef.current.textContent = `${Math.round(95 * p)}%`;
    if (arcRef.current) arcRef.current.style.strokeDashoffset = String(100 * (1 - p));
    if (waveRef.current) waveRef.current.style.strokeDashoffset = String(100 * (1 - p));
    if (distRef.current) distRef.current.style.transform = `scaleX(${Math.max(0.05, p)})`;
  }, []);

  useScrollEffect(sectionRef, onProgress, {
    startY: 0.94,
    endY: 0.45,
    damping: 0.09,
  });

  return (
    <section
      ref={sectionRef}
      aria-label="Platform metrics"
      className="relative w-full overflow-x-clip border-y border-border/70 bg-white/80 py-14 sm:py-16 dark:bg-[#0B101B]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4 md:gap-8">
          {/* 50+ Industries */}
          <div className="flex flex-col justify-between gap-4 border-l border-slate-200 pl-4 sm:pl-6 dark:border-white/10">
            <div>
              <p
                ref={indRef}
                className="font-display text-4xl leading-none tracking-[-0.02em] text-[#0A1426] tabular-nums sm:text-5xl dark:text-white"
              >
                50+
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                Industries covered
              </p>
            </div>
            <div className="flex items-center gap-1" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full ${
                    i < 9
                      ? "bg-sky-600/80 dark:bg-sky-400/85"
                      : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* 1,000+ Prompts */}
          <div className="flex flex-col justify-between gap-4 border-l border-slate-200 pl-4 sm:pl-6 dark:border-white/10">
            <div>
              <p
                ref={promptRef}
                className="font-display text-4xl leading-none tracking-[-0.02em] text-[#0A1426] tabular-nums sm:text-5xl dark:text-white"
              >
                1,000+
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                Interview prompts
              </p>
            </div>
            <div
              ref={distRef}
              className="flex h-2 w-full max-w-[140px] origin-left gap-0.5 overflow-hidden rounded-full will-change-transform"
              aria-hidden="true"
            >
              <span className="h-full w-[42%] bg-[#0A1426] dark:bg-white" />
              <span className="h-full w-[34%] bg-sky-500 dark:bg-sky-400" />
              <span className="h-full w-[24%] bg-slate-300 dark:bg-slate-600" />
            </div>
          </div>

          {/* 95% Success Rate */}
          <div className="flex flex-col justify-between gap-4 border-l border-slate-200 pl-4 sm:pl-6 dark:border-white/10">
            <div>
              <p
                ref={satRef}
                className="font-display text-4xl leading-none tracking-[-0.02em] text-[#0A1426] tabular-nums sm:text-5xl dark:text-white"
              >
                95%
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                Candidate satisfaction
              </p>
            </div>
            <svg viewBox="0 0 80 28" className="h-5 w-16" aria-hidden="true">
              <path
                d="M 6 24 A 34 34 0 0 1 74 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                className="text-slate-200 dark:text-slate-700"
              />
              <path
                ref={arcRef}
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset="0"
                d="M 6 24 A 34 34 0 0 1 71 19"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                className="text-emerald-500 dark:text-emerald-400"
              />
            </svg>
          </div>

          {/* 24/7 AI Coaching */}
          <div className="flex flex-col justify-between gap-4 border-l border-slate-200 pl-4 sm:pl-6 dark:border-white/10">
            <div>
              <p className="font-display text-4xl leading-none tracking-[-0.02em] text-[#0A1426] tabular-nums sm:text-5xl dark:text-white">
                24/7
              </p>
              <p className="mt-1.5 text-xs font-medium text-slate-500 sm:text-sm dark:text-slate-400">
                Always-on AI advisor
              </p>
            </div>
            <svg viewBox="0 0 96 20" className="h-4 w-20 text-sky-600 dark:text-sky-400" aria-hidden="true">
              <path
                ref={waveRef}
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset="0"
                d="M2 10 H20 L26 4 L32 16 L38 7 L44 13 L50 10 H68 L74 3 L80 17 L86 10 H94"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
