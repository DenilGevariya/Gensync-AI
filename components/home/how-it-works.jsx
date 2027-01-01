"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, FileText, Sparkles, Clock } from "lucide-react";

const STEPS = [
  {
    num: "01",
    title: "Professional Onboarding",
    desc: "Share your target role, industry, and experience level so every insight fits you from day one.",
  },
  {
    num: "02",
    title: "Craft Your Documents",
    desc: "Build ATS-optimized resumes and tailored cover letters in minutes with editable markdown control.",
  },
  {
    num: "03",
    title: "Prepare for Interviews",
    desc: "Rehearse role-specific technical and behavioral questions with instant scoring and clarity notes.",
  },
  {
    num: "04",
    title: "Track Your Progress",
    desc: "Watch your readiness curve climb across quizzes, resume scores, and roadmap milestones.",
  },
];

function StepPreview({ stepIndex }) {
  if (stepIndex === 0) {
    return (
      <div key="step-0" className="step-panel-enter space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-white/10">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Profile Calibration
          </span>
          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700 dark:bg-sky-500/15 dark:text-sky-300">
            Step 1 of 4
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Target Track
            </p>
            <div className="flex flex-wrap gap-2">
              {["Full-Stack Engineer", "Product Manager", "Data Analyst", "ML Engineer"].map(
                (role, i) => (
                  <span
                    key={role}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                      i === 0
                        ? "border-[#0A1426] bg-[#0A1426] text-white dark:border-white dark:bg-white dark:text-[#0A1426]"
                        : "border-slate-200 bg-white text-slate-600 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-300"
                    }`}
                  >
                    {i === 0 && <Check className="h-3 w-3" />}
                    {role}
                  </span>
                )
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            {[
              { label: "Industry", val: "FinTech & SaaS" },
              { label: "Experience", val: "3–5 Years" },
            ].map((field) => (
              <div
                key={field.label}
                className="rounded-xl border border-slate-200 bg-white p-3.5 dark:border-white/10 dark:bg-slate-900"
              >
                <p className="text-[10.5px] font-medium uppercase tracking-wider text-slate-400">
                  {field.label}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#0A1426] dark:text-white">
                  {field.val}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-200/70 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            Personalized roadmap, salary band &amp; quiz bank ready.
          </div>
        </div>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div key="step-1" className="step-panel-enter space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-white/10">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Document Studio
          </span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            PDF &amp; Markdown
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          {/* Resume preview card */}
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-white/10 dark:bg-slate-900">
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0A1426] dark:text-white">
                <FileText className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                Resume_v3.pdf
              </div>
              <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                94 ATS
              </span>
            </div>
            <div className="space-y-2">
              <div className="h-2 w-24 rounded-full bg-[#0A1426] dark:bg-slate-100" />
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="h-1.5 w-11/12 rounded-full bg-sky-200 dark:bg-sky-500/40" />
              <div className="h-1.5 w-4/5 rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="h-1.5 w-3/4 rounded-full bg-sky-200 dark:bg-sky-500/40" />
            </div>
          </div>

          {/* Cover letter preview card */}
          <div className="rounded-xl border border-sky-200/80 bg-sky-50/50 p-4 dark:border-sky-500/25 dark:bg-sky-500/10">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#0A1426] dark:text-white">
                Cover Letter
              </span>
              <span className="rounded bg-white px-1.5 py-0.5 text-[9.5px] font-semibold text-sky-700 dark:bg-slate-900 dark:text-sky-300">
                TAILORED
              </span>
            </div>
            <p className="text-[11.5px] leading-relaxed text-slate-600 dark:text-slate-300">
              &ldquo;Over the past three years, I scaled React dashboards serving
              120k+ users and cut load times by 69% — directly matching your
              platform team&apos;s Q2 goals.&rdquo;
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (stepIndex === 2) {
    return (
      <div key="step-2" className="step-panel-enter space-y-5">
        <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-white/10">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
            Mock Interview Session
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
            01:42 / 02:30
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900">
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-sky-600 dark:text-sky-400">
            System Design · Question 4 of 10
          </p>
          <p className="mt-2 font-display text-2xl leading-snug text-[#0A1426] dark:text-white">
            How would you cut P99 latency on a high-traffic analytics endpoint?
          </p>
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full w-[68%] rounded-full bg-sky-600 dark:bg-sky-400" />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: "Clarity", score: "9.1" },
            { label: "Depth", score: "8.7" },
            { label: "Structure", score: "9.4" },
          ].map((m) => (
            <div
              key={m.label}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center dark:border-white/10 dark:bg-slate-900"
            >
              <p className="font-display text-2xl leading-none text-[#0A1426] tabular-nums dark:text-white">
                {m.score}
              </p>
              <p className="mt-1 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
                {m.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div key="step-3" className="step-panel-enter space-y-5">
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3.5 dark:border-white/10">
        <span className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
          Progress Analytics
        </span>
        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
          +24% this month
        </span>
      </div>

      {/* Crisp SVG growth bars */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-slate-900">
        <div className="flex h-28 items-end justify-between gap-2.5 pt-2">
          {[
            { wk: "W1", h: "38%" },
            { wk: "W2", h: "52%" },
            { wk: "W3", h: "64%" },
            { wk: "W4", h: "76%" },
            { wk: "W5", h: "85%" },
            { wk: "W6", h: "94%" },
          ].map((b, i) => (
            <div key={b.wk} className="flex flex-1 flex-col items-center gap-2 h-full justify-end">
              <div
                className={`w-full rounded-t-md transition-all ${
                  i === 5
                    ? "bg-sky-600 dark:bg-sky-400"
                    : "bg-slate-200 dark:bg-slate-700"
                }`}
                style={{ height: b.h }}
              />
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                {b.wk}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        {[
          { label: "Resume ATS Score", pct: "94%" },
          { label: "Mock Interviews Completed", pct: "4 / 5" },
          { label: "Roadmap Milestones", pct: "68%" },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs dark:border-white/10 dark:bg-slate-900"
          >
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {item.label}
            </span>
            <span className="font-semibold text-[#0A1426] tabular-nums dark:text-white">
              {item.pct}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef(null);
  const railFillRef = useRef(null);
  const manualRef = useRef(false);
  const activeRef = useRef(0);

  const selectManual = useCallback((idx) => {
    manualRef.current = true;
    activeRef.current = idx;
    setActive(idx);
    if (railFillRef.current) {
      railFillRef.current.style.transform = `scaleY(${(idx + 1) / STEPS.length})`;
    }
  }, []);

  // Scroll-synced step progression (01 -> 02 -> 03 -> 04) with vertical progress rail
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    let current = 0;
    let target = 0;
    let rafId = null;

    const tick = () => {
      const diff = target - current;
      if (Math.abs(diff) < 0.002) {
        current = target;
      } else {
        current += diff * 0.08;
      }
      if (!manualRef.current && railFillRef.current) {
        railFillRef.current.style.transform = `scaleY(${Math.max(0.08, current)})`;
      }
      if (!manualRef.current) {
        const nextStep = Math.min(
          STEPS.length - 1,
          Math.max(0, Math.floor(current * STEPS.length))
        );
        if (nextStep !== activeRef.current) {
          activeRef.current = nextStep;
          setActive(nextStep);
        }
      }
      if (Math.abs(target - current) >= 0.002) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Reset manual pause once section scrolls completely off screen
      if (rect.bottom < 0 || rect.top > vh) {
        manualRef.current = false;
      }
      if (manualRef.current) return;

      const startY = vh * 0.82;
      const endY = Math.min(-vh * 0.05, vh * 0.18 - rect.height * 0.72);
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      target = Math.max(0, Math.min(1, raw));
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
    <section
      ref={sectionRef}
      aria-labelledby="how-heading"
      className="relative w-full overflow-x-clip border-t border-border/70 bg-white/75 py-20 sm:py-24 lg:py-28 dark:bg-[#0B101B]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 max-w-2xl md:mb-14">
          <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
            <span className="h-px w-7 bg-sky-600 dark:bg-sky-400" />
            <span>How It Works</span>
          </div>
          <h2
            id="how-heading"
            className="font-display text-4xl font-normal leading-[1.03] tracking-[-0.025em] text-[#0A1426] sm:text-5xl lg:text-[3.5rem] dark:text-slate-50"
          >
            Four steps to your{" "}
            <span className="italic text-sky-600 dark:text-sky-400">
              next offer.
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Interactive Stepper Rail with scroll-synced vertical progress line */}
          <div className="relative lg:col-span-5">
            {/* Vertical progress track */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-[2px] bg-slate-200/80 dark:bg-white/10"
            >
              <div
                ref={railFillRef}
                className="h-full w-full origin-top bg-sky-600 will-change-transform dark:bg-sky-400"
                style={{ transform: "scaleY(0.25)" }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Workflow steps"
              className="flex flex-col divide-y divide-slate-200/80 border-y border-slate-200/80 pl-5 sm:pl-6 dark:divide-white/10 dark:border-white/10"
            >
              {STEPS.map((step, idx) => {
                const isSelected = active === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectManual(idx)}
                    onMouseEnter={() => selectManual(idx)}
                    className={`group flex w-full items-start gap-4 py-5 text-left transition-opacity sm:py-6 ${
                      isSelected
                        ? "opacity-100"
                        : "opacity-55 hover:opacity-95"
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 font-display text-2xl leading-none tabular-nums transition-colors ${
                        isSelected
                          ? "text-sky-600 dark:text-sky-400"
                          : "text-slate-400 dark:text-slate-500"
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-base font-semibold tracking-tight text-[#0A1426] sm:text-lg dark:text-white">
                        {step.title}
                      </h3>
                      <p
                        className={`mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 ${
                          isSelected ? "block" : "hidden sm:block"
                        }`}
                      >
                        {step.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Synced Interactive Visual Preview Panel (sticky on desktop!) */}
          <div className="lg:col-span-7 lg:sticky lg:top-28">
            <div className="rounded-2xl border border-slate-200/90 bg-[#F7F9FC] p-5 shadow-[0_24px_60px_-28px_rgba(10,20,38,0.16)] sm:rounded-3xl sm:p-8 dark:border-white/10 dark:bg-[#090E19] dark:shadow-[0_28px_72px_-28px_rgba(0,0,0,0.75)]">
              <StepPreview stepIndex={active} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
