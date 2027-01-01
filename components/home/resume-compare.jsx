"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GripVertical, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function RawResumeCard() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-[#F6F5F3] p-5 text-slate-700 sm:p-8 dark:bg-[#14161D] dark:text-slate-300">
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-300/80 pb-4 dark:border-white/10">
          <div>
            <p className="text-lg font-semibold text-slate-800 dark:text-slate-200">
              Alex Morgan
            </p>
            <p className="text-xs text-slate-500">
              alex@email.com · Software Developer
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50 px-3 py-1 text-[11px] font-semibold text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300">
            <AlertTriangle className="h-3.5 w-3.5" />
            ATS Score: 42 / 100
          </span>
        </div>

        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          Experience
        </p>
        <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          Frontend Developer — WebCorp
        </p>
        <p className="mb-3 text-xs text-slate-500">2023 – Present</p>

        <ul className="space-y-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          <li className="flex gap-2">
            <span className="text-slate-400">•</span>
            <span>Worked on building web pages using React and JavaScript.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-slate-400">•</span>
            <span>Helped the team make the dashboard faster and fix bugs.</span>
          </li>
          <li className="flex gap-2">
            <span className="text-slate-400">•</span>
            <span>Collaborated with designers and backend developers on new features.</span>
          </li>
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-dashed border-slate-300 pt-4 text-[11px] text-slate-500 dark:border-white/10">
        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 line-through dark:bg-white/5">
          No metrics
        </span>
        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 line-through dark:bg-white/5">
          Weak action verbs
        </span>
        <span className="rounded-md bg-slate-200/80 px-2 py-0.5 line-through dark:bg-white/5">
          Missing keywords
        </span>
      </div>
    </div>
  );
}

function PolishedResumeCard() {
  return (
    <div className="flex h-full w-full flex-col justify-between bg-white p-5 text-[#0A1426] sm:p-8 dark:bg-[#0B1424] dark:text-slate-100">
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-sky-200/80 pb-4 dark:border-sky-500/25">
          <div>
            <p className="font-display text-2xl leading-none text-[#0A1426] dark:text-white">
              Alex Morgan
            </p>
            <p className="mt-1 text-xs font-medium text-sky-700 dark:text-sky-300">
              Senior Frontend Engineer · React, TypeScript &amp; Performance
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" />
            ATS Score: 94 / 100
          </span>
        </div>

        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-sky-600 dark:text-sky-400">
          Experience
        </p>
        <p className="text-sm font-semibold text-[#0A1426] dark:text-white">
          Frontend Engineer — WebCorp
        </p>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          2023 – Present · Next.js · TypeScript · Core Web Vitals
        </p>

        <ul className="space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
          <li className="flex gap-2">
            <span className="font-bold text-sky-600 dark:text-sky-400">•</span>
            <span>
              Architected{" "}
              <mark className="rounded bg-sky-100 px-1 py-0.5 font-medium text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                React &amp; Next.js
              </mark>{" "}
              workflows serving <strong>120k+ monthly users</strong>, raising
              conversion by <strong>18%</strong>.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-sky-600 dark:text-sky-400">•</span>
            <span>
              Reduced dashboard LCP from 3.9s to <strong>1.2s (-69%)</strong>{" "}
              via code-splitting and{" "}
              <mark className="rounded bg-sky-100 px-1 py-0.5 font-medium text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                caching optimization
              </mark>
              .
            </span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-sky-600 dark:text-sky-400">•</span>
            <span>
              Partnered with Design &amp; API teams to ship a{" "}
              <mark className="rounded bg-sky-100 px-1 py-0.5 font-medium text-sky-900 dark:bg-sky-500/20 dark:text-sky-200">
                design system
              </mark>{" "}
              adopted across 4 product squads.
            </span>
          </li>
        </ul>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-200/80 pt-4 text-[11px] font-medium dark:border-white/10">
        {["Quantified Impact", "ATS Keywords", "Executive Tone"].map((tag) => (
          <span
            key={tag}
            className="rounded-md border border-emerald-200/80 bg-emerald-50/70 px-2 py-0.5 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
          >
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

function getModeFromPercent(val) {
  if (val >= 65) return "raw";
  if (val <= 35) return "polished";
  return "split";
}

export default function ResumeCompare() {
  const INITIAL_PCT = 86;
  const [mode, setMode] = useState("raw");
  const [sliderVal, setSliderVal] = useState(INITIAL_PCT);

  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const overlayRef = useRef(null);
  const dividerRef = useRef(null);

  const draggingRef = useRef(false);
  const manualOverrideRef = useRef(false);
  const currentPctRef = useRef(INITIAL_PCT);
  const targetPctRef = useRef(INITIAL_PCT);
  const rafRef = useRef(null);
  const modeRef = useRef("raw");
  const reducedMotionRef = useRef(false);

  const applyPercentToDom = useCallback((val) => {
    const clamped = Math.max(8, Math.min(92, val));
    if (overlayRef.current) {
      overlayRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${clamped}%`;
    }
    const nextMode = getModeFromPercent(clamped);
    if (nextMode !== modeRef.current) {
      modeRef.current = nextMode;
      setMode(nextMode);
    }
  }, []);

  const startAnimation = useCallback(() => {
    if (rafRef.current !== null) return;
    const step = () => {
      const diff = targetPctRef.current - currentPctRef.current;
      if (reducedMotionRef.current || Math.abs(diff) < 0.08) {
        currentPctRef.current = targetPctRef.current;
        applyPercentToDom(currentPctRef.current);
        rafRef.current = null;
        return;
      }
      // Smooth slow damped glide for cinematic scroll response
      currentPctRef.current += diff * 0.065;
      applyPercentToDom(currentPctRef.current);
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyPercentToDom]);

  const setManualPercent = useCallback(
    (val, immediate = false) => {
      const clamped = Math.max(8, Math.min(92, val));
      manualOverrideRef.current = true;
      targetPctRef.current = clamped;
      setSliderVal(Math.round(clamped));
      if (immediate || reducedMotionRef.current) {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        currentPctRef.current = clamped;
        applyPercentToDom(clamped);
      } else {
        startAnimation();
      }
    },
    [applyPercentToDom, startAnimation]
  );

  // Scroll-linked slider reveal (slow, smooth interpolation as user scrolls through section)
  useEffect(() => {
    reducedMotionRef.current =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const handleScroll = () => {
      const el = trackRef.current;
      if (!el || draggingRef.current) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;

      // Re-enable scroll-sync once the section scrolls completely out of view
      if (rect.bottom < 0 || rect.top > vh) {
        manualOverrideRef.current = false;
      }
      if (manualOverrideRef.current) return;

      // Sweep slowly as the card travels from near the bottom of viewport to near the top
      const startY = vh * 0.88;
      const endY = vh * 0.14;
      const rawProgress = (startY - rect.top) / Math.max(1, startY - endY);
      const progress = Math.max(0, Math.min(1, rawProgress));

      // Gentle smoothstep easing so start & finish feel unhurried
      const eased = progress * progress * (3 - 2 * progress);

      // Move smoothly from 86% (Raw Draft) -> 10% (GensyncAI Polished)
      const nextTarget = 86 - eased * 76;
      targetPctRef.current = nextTarget;
      startAnimation();
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [startAnimation]);

  const updateFromClientX = useCallback(
    (clientX) => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const raw = ((clientX - rect.left) / rect.width) * 100;
      setManualPercent(raw, true);
    },
    [setManualPercent]
  );

  const handlePointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="compare-heading"
      className="relative w-full overflow-x-clip bg-[#FAFBFD] py-20 sm:py-24 lg:py-28 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col items-start justify-between gap-5 sm:mb-12 md:flex-row md:items-end">
          <div>
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
              <span className="h-px w-7 bg-sky-600 dark:bg-sky-400" />
              <span>See The Difference</span>
            </div>
            <h2
              id="compare-heading"
              className="font-display text-4xl font-normal leading-[1.03] tracking-[-0.025em] text-[#0A1426] sm:text-5xl dark:text-slate-50"
            >
              From rough draft to{" "}
              <span className="italic text-sky-600 dark:text-sky-400">
                shortlist-ready.
              </span>
            </h2>
          </div>

          {/* Quick toggle pills (great for mobile & accessibility) */}
          <div className="inline-flex shrink-0 items-center rounded-full border border-slate-200 bg-white p-1 shadow-xs dark:border-white/10 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setManualPercent(88)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "raw"
                  ? "bg-[#0A1426] text-white dark:bg-white dark:text-[#0A1426]"
                  : "text-slate-600 hover:text-[#0A1426] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Raw Draft
            </button>
            <button
              type="button"
              onClick={() => setManualPercent(52)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "split"
                  ? "bg-[#0A1426] text-white dark:bg-white dark:text-[#0A1426]"
                  : "text-slate-600 hover:text-[#0A1426] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              Split
            </button>
            <button
              type="button"
              onClick={() => setManualPercent(12)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                mode === "polished"
                  ? "bg-[#0A1426] text-white dark:bg-white dark:text-[#0A1426]"
                  : "text-slate-600 hover:text-[#0A1426] dark:text-slate-400 dark:hover:text-white"
              }`}
            >
              GensyncAI
            </button>
          </div>
        </div>

        {/* Interactive Split Comparison Container */}
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative min-h-[410px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-slate-200/90 shadow-[0_24px_60px_-28px_rgba(10,20,38,0.22)] touch-none sm:min-h-[390px] sm:rounded-3xl dark:border-white/10 dark:shadow-[0_28px_72px_-28px_rgba(0,0,0,0.8)]"
        >
          {/* Base layer: GensyncAI Polished */}
          <div className="h-full w-full">
            <PolishedResumeCard />
          </div>

          {/* Overlay layer: Raw Draft clipped strictly by scroll/drag % */}
          <div
            ref={overlayRef}
            className="pointer-events-none absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - INITIAL_PCT}% 0 0)` }}
          >
            <RawResumeCard />
          </div>

          {/* Vertical divider + Handle */}
          <div
            ref={dividerRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-sky-600 shadow-[0_0_16px_rgba(2,132,199,0.55)] dark:bg-sky-400"
            style={{ left: `${INITIAL_PCT}%` }}
          >
            <div className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-[#0A1426] text-white shadow-lg dark:border-slate-900 dark:bg-sky-400 dark:text-[#0A1426]">
              <GripVertical className="h-4 w-4" />
            </div>
          </div>

          {/* Accessible range input */}
          <input
            type="range"
            min={8}
            max={92}
            value={sliderVal}
            onChange={(e) => setManualPercent(Number(e.target.value), true)}
            aria-label="Compare raw draft resume against GensyncAI polished resume"
            className="sr-only"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Scroll slowly to reveal — or drag the slider directly.</span>
          <Button asChild variant="link" className="h-auto p-0 text-xs font-semibold text-sky-600 dark:text-sky-400">
            <Link href="/resume-analyzer/upload">
              Test your own resume <ArrowRight className="ml-1 h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
