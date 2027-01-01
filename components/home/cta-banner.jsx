"use client";

import { useCallback, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, TrendingUp, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useScrollEffect } from "@/hooks/use-scroll-effect";

export default function CtaBanner() {
  const sectionRef = useRef(null);
  const c1Ref = useRef(null);
  const c2Ref = useRef(null);
  const c3Ref = useRef(null);
  const n1Ref = useRef(null);
  const n2Ref = useRef(null);
  const n3Ref = useRef(null);

  const onProgress = useCallback((p) => {
    // Staggered soft vertical glide as user scrolls into CTA
    const inv = 1 - p;
    if (c1Ref.current) c1Ref.current.style.transform = `translate3d(0, ${(inv * 24).toFixed(1)}px, 0)`;
    if (c2Ref.current) c2Ref.current.style.transform = `translate3d(0, ${(inv * 38).toFixed(1)}px, 0)`;
    if (c3Ref.current) c3Ref.current.style.transform = `translate3d(0, ${(inv * 18).toFixed(1)}px, 0)`;

    if (n1Ref.current) n1Ref.current.textContent = String(Math.round(94 * p));
    if (n2Ref.current) n2Ref.current.textContent = (9.1 * p).toFixed(1);
    if (n3Ref.current) n3Ref.current.textContent = `$${Math.round(145 * p)}k`;
  }, []);

  useScrollEffect(sectionRef, onProgress, {
    startY: 0.96,
    endY: 0.45,
    damping: 0.085,
  });

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-[#FAFBFD] py-16 sm:py-20 lg:py-24 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0A1426] px-6 py-12 text-white shadow-[0_32px_80px_-28px_rgba(10,20,38,0.45)] sm:px-10 sm:py-16 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-14 lg:py-16 dark:border-sky-400/20 dark:bg-[#0D1628]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-500/25 blur-[100px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-12 h-64 w-64 rounded-full bg-cyan-500/15 blur-[90px]"
          />

          <div className="relative z-10 lg:col-span-7">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-300">
              <span className="h-px w-7 bg-sky-400" />
              <span>Start Today</span>
            </div>
            <h2 className="font-display text-4xl font-normal leading-[1.03] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.75rem]">
              Ready to make your next move{" "}
              <span className="italic text-sky-300">count?</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Join professionals sharpening resumes, acing interviews, and
              tracking real market data in one calm workspace.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                size="lg"
                className="group h-12 w-full rounded-full bg-white px-7 text-[0.9375rem] font-semibold text-[#0A1426] hover:bg-slate-100 sm:w-auto"
              >
                <Link href="/dashboard">
                  <span>Start Your Journey</span>
                  <ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-white/20 bg-white/5 px-6 text-[0.9375rem] font-medium text-white hover:border-white/40 hover:bg-white/10 sm:w-auto"
              >
                <Link href="/resume-analyzer/upload">Analyze a Resume</Link>
              </Button>
            </div>
          </div>

          <div className="relative z-10 mt-10 grid grid-cols-2 gap-3 lg:col-span-5 lg:mt-0">
            <div
              ref={c1Ref}
              className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md transition-colors will-change-transform hover:bg-white/[0.11]"
            >
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              <p
                ref={n1Ref}
                className="mt-3 font-display text-3xl leading-none text-white tabular-nums"
              >
                94
              </p>
              <p className="mt-1 text-xs text-slate-300">ATS Match Score</p>
            </div>
            <div
              ref={c2Ref}
              className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-md transition-colors will-change-transform hover:bg-white/[0.11] lg:translate-y-4"
            >
              <Award className="h-5 w-5 text-sky-300" />
              <p
                ref={n2Ref}
                className="mt-3 font-display text-3xl leading-none text-white tabular-nums"
              >
                9.1
              </p>
              <p className="mt-1 text-xs text-slate-300">Mock Clarity / 10</p>
            </div>
            <div
              ref={c3Ref}
              className="col-span-2 flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3.5 backdrop-blur-md transition-colors will-change-transform hover:bg-white/[0.11] lg:translate-y-2"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                  <TrendingUp className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Target Compensation Band
                  </p>
                  <p className="text-xs text-slate-300">
                    Updated weekly by AI market analysis
                  </p>
                </div>
              </div>
              <span
                ref={n3Ref}
                className="font-display text-2xl text-sky-300 tabular-nums"
              >
                $145k
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
