"use client";

import { useCallback, useRef, useState } from "react";
import { Check, AlertCircle, Sparkles, TrendingUp, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useScrollEffect } from "@/hooks/use-scroll-effect";

const KEYWORDS = [
  { label: "React", ok: true },
  { label: "System Design", ok: true },
  { label: "TypeScript", ok: true },
  { label: "GraphQL", ok: false },
];

const ROADMAP_NODES = {
  core: {
    title: "Core Skills",
    detail: "TypeScript, React patterns, testing & performance basics.",
  },
  system: {
    title: "System Design",
    detail: "Caching layers, queues, API contracts & fault tolerance.",
  },
  arch: {
    title: "Architecture",
    detail: "Active track — modular frontend scale & design systems.",
  },
  lead: {
    title: "Staff Lead",
    detail: "Cross-team technical direction, mentoring & RFC ownership.",
  },
};

const SALARY_BANDS = [
  {
    id: "junior",
    tier: "Junior",
    range: "$78k",
    pct: 46,
    growth: "+9.4%",
    label: "Entry-level demand YoY",
    tags: ["React", "SQL", "Git"],
    color: "bg-slate-300 dark:bg-slate-600",
  },
  {
    id: "mid",
    tier: "Mid-Level",
    range: "$118k",
    pct: 70,
    growth: "+14.2%",
    label: "Hiring velocity YoY",
    tags: ["Next.js", "AI Ops", "Postgres"],
    color: "bg-sky-500/80 dark:bg-sky-500/75",
  },
  {
    id: "senior",
    tier: "Senior",
    range: "$162k",
    pct: 95,
    growth: "+18.6%",
    label: "Leadership demand YoY",
    tags: ["System Design", "LLM APIs", "Scale"],
    color: "bg-[#0A1426] dark:bg-sky-300",
  },
];

export default function BentoFeatures() {
  const sectionRef = useRef(null);
  const ringRef = useRef(null);
  const scoreNumRef = useRef(null);
  const sparkRef = useRef(null);
  const readinessNumRef = useRef(null);
  const path1Ref = useRef(null);
  const path2Ref = useRef(null);
  const path3Ref = useRef(null);
  const path4Ref = useRef(null);
  const barRefs = useRef([]);

  const [activeNode, setActiveNode] = useState("arch");
  const [activeBand, setActiveBand] = useState("mid");

  const radius = 38;
  const circ = 2 * Math.PI * radius;

  const onProgress = useCallback(
    (p) => {
      // ATS Ring: 0 -> 88
      const atsP = Math.max(0, Math.min(1, p * 1.15));
      if (ringRef.current) {
        ringRef.current.style.strokeDashoffset = String(
          circ * (1 - (88 / 100) * atsP)
        );
      }
      if (scoreNumRef.current) {
        scoreNumRef.current.textContent = String(Math.round(88 * atsP));
      }

      // Roadmap branching connector draw (uses normalized pathLength=100)
      const roadP = Math.max(0, Math.min(1, (p - 0.08) / 0.8));
      [path1Ref, path2Ref, path3Ref, path4Ref].forEach((r) => {
        if (r.current) {
          r.current.style.strokeDashoffset = String(100 * (1 - roadP));
        }
      });

      // Interview sparkline draw & readiness 62% -> 92%
      const sparkP = Math.max(0, Math.min(1, (p - 0.12) / 0.85));
      if (sparkRef.current) {
        sparkRef.current.style.strokeDashoffset = String(100 * (1 - sparkP));
      }
      if (readinessNumRef.current) {
        readinessNumRef.current.textContent = `${Math.round(62 + 30 * sparkP)}%`;
      }

      // Salary bars fill
      const barP = Math.max(0, Math.min(1, (p - 0.1) / 0.82));
      SALARY_BANDS.forEach((b, i) => {
        const el = barRefs.current[i];
        if (el) {
          el.style.width = `${(b.pct * barP).toFixed(1)}%`;
        }
      });
    },
    [circ]
  );

  useScrollEffect(sectionRef, onProgress, {
    startY: 0.9,
    endY: 0.05,
    damping: 0.08,
  });

  const selectedBand =
    SALARY_BANDS.find((b) => b.id === activeBand) || SALARY_BANDS[1];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="features-heading"
      className="relative w-full overflow-x-clip bg-[#FAFBFD] py-20 sm:py-24 lg:py-28 dark:bg-[#090D16]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col gap-4 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
              <span className="h-px w-7 bg-sky-600 dark:bg-sky-400" />
              <span>Platform Suite</span>
            </div>
            <h2
              id="features-heading"
              className="font-display text-4xl font-normal leading-[1.03] tracking-[-0.025em] text-[#0A1426] sm:text-5xl lg:text-[3.5rem] dark:text-slate-50"
            >
              Every tool you need,{" "}
              <span className="italic text-sky-600 dark:text-sky-400">
                visually connected.
              </span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-slate-600 sm:text-[0.95rem] dark:text-slate-400">
            Four focused workspaces built to turn your background into measurable
            offers — scroll or interact with each card to preview.
          </p>
        </div>

        {/* Asymmetric 12-Col Bento Grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          {/* Card 1: ATS Resume Analyzer (Wide 7 cols) */}
          <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(10,20,38,0.03)] transition-all hover:border-sky-300/80 hover:shadow-[0_20px_50px_-28px_rgba(10,20,38,0.18)] sm:rounded-3xl sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-slate-900/55 dark:hover:border-sky-500/35">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  01 · ATS Analyzer
                </span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0A1426] sm:text-2xl dark:text-white">
                  Instant resume diagnostics
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Pinpoint missing role keywords, formatting bottlenecks, and
                  actionable rewrite suggestions before you hit apply.
                </p>
              </div>
              <Link
                href="/resume-analyzer/upload"
                aria-label="Open Resume Analyzer"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all group-hover:border-sky-500 group-hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:group-hover:border-sky-400 dark:group-hover:text-sky-300"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-4 sm:grid-cols-12 sm:items-center sm:p-5 dark:border-white/[0.08] dark:bg-[#0B1120]">
              <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm sm:col-span-6 dark:border-white/10 dark:bg-slate-900">
                <div className="mb-3 flex items-center justify-between">
                  <div className="h-2.5 w-20 rounded-full bg-[#0A1426] dark:bg-slate-100" />
                  <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                    PARSED
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
                  <div className="h-1.5 w-11/12 rounded-full bg-sky-200 dark:bg-sky-500/40" />
                  <div className="h-1.5 w-4/5 rounded-full bg-slate-200 dark:bg-slate-700" />
                  <div className="pt-1.5">
                    <div className="mb-1.5 h-2 w-16 rounded-full bg-slate-300 dark:bg-slate-600" />
                    <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700" />
                    <div className="mt-1.5 h-1.5 w-5/6 rounded-full bg-sky-200 dark:bg-sky-500/40" />
                    <div className="mt-1.5 h-1.5 w-3/4 rounded-full bg-slate-200 dark:bg-slate-700" />
                  </div>
                </div>
                <div
                  aria-hidden="true"
                  className="ats-scanline pointer-events-none absolute inset-x-0 top-2 h-0.5 bg-gradient-to-r from-transparent via-sky-500 to-transparent shadow-[0_0_12px_rgba(14,165,233,0.8)]"
                />
              </div>

              <div className="flex flex-col gap-3.5 sm:col-span-6">
                <div className="flex items-center gap-3.5">
                  <div className="relative h-20 w-20 shrink-0">
                    <svg
                      viewBox="0 0 96 96"
                      className="h-full w-full -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <circle
                        ref={ringRef}
                        cx="48"
                        cy="48"
                        r={radius}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="8"
                        strokeLinecap="round"
                        strokeDasharray={circ}
                        strokeDashoffset={circ * (1 - 0.88)}
                        className="text-sky-600 dark:text-sky-400"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span
                        ref={scoreNumRef}
                        className="font-display text-2xl leading-none text-[#0A1426] tabular-nums dark:text-white"
                      >
                        88
                      </span>
                      <span className="text-[9px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        ATS
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0A1426] dark:text-white">
                      Strong match
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      3 of 4 core skills found
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {KEYWORDS.map((kw) => (
                    <span
                      key={kw.label}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10.5px] font-medium transition-transform hover:-translate-y-0.5 ${
                        kw.ok
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/25 dark:bg-emerald-500/10 dark:text-emerald-300"
                          : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300"
                      }`}
                    >
                      {kw.ok ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <AlertCircle className="h-3 w-3" />
                      )}
                      {kw.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Interactive Career Roadmap Graph (5 cols) */}
          <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(10,20,38,0.03)] transition-all hover:border-sky-300/80 hover:shadow-[0_20px_50px_-28px_rgba(10,20,38,0.18)] sm:rounded-3xl sm:p-8 lg:col-span-5 dark:border-white/10 dark:bg-slate-900/55 dark:hover:border-sky-500/35">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  02 · Roadmaps
                </span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0A1426] sm:text-2xl dark:text-white">
                  Visual skill trees
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Hover or tap any milestone to preview your node-by-node path.
                </p>
              </div>
              <Link
                href="/roadmap"
                aria-label="Open Roadmaps"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all group-hover:border-sky-500 group-hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:group-hover:border-sky-400 dark:group-hover:text-sky-300"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-3.5 sm:p-4 dark:border-white/[0.08] dark:bg-[#0B1120]">
              <svg
                viewBox="0 0 400 176"
                className="h-auto w-full"
                role="img"
                aria-label="Interactive branching career roadmap"
              >
                <path
                  ref={path1Ref}
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M 106 88 C 132 88, 132 40, 154 40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="text-sky-500/80"
                />
                <path
                  ref={path2Ref}
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M 106 88 C 132 88, 132 136, 154 136"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="text-sky-500/80"
                />
                <path
                  ref={path3Ref}
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M 274 40 C 294 40, 294 88, 312 88"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  className="text-slate-300 dark:text-slate-600"
                />
                <path
                  ref={path4Ref}
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M 274 136 C 294 136, 294 88, 312 88"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  className="text-sky-500/80"
                />

                {/* Core Skills */}
                <g
                  onMouseEnter={() => setActiveNode("core")}
                  onClick={() => setActiveNode("core")}
                  className="cursor-pointer"
                >
                  <rect
                    x="6"
                    y="66"
                    width="100"
                    height="44"
                    rx="10"
                    className={`transition-colors ${
                      activeNode === "core"
                        ? "fill-emerald-50 stroke-emerald-500 dark:fill-emerald-500/15 dark:stroke-emerald-400"
                        : "fill-white stroke-emerald-300 dark:fill-slate-900 dark:stroke-emerald-500/40"
                    }`}
                    strokeWidth="1.6"
                  />
                  <circle cx="22" cy="88" r="4.5" className="fill-emerald-500" />
                  <text
                    x="33"
                    y="92"
                    className="fill-[#0A1426] text-[10.5px] font-semibold dark:fill-slate-100"
                  >
                    Core Skills
                  </text>
                </g>

                {/* System Design */}
                <g
                  onMouseEnter={() => setActiveNode("system")}
                  onClick={() => setActiveNode("system")}
                  className="cursor-pointer"
                >
                  <rect
                    x="154"
                    y="18"
                    width="120"
                    height="44"
                    rx="10"
                    className={`transition-colors ${
                      activeNode === "system"
                        ? "fill-sky-50 stroke-sky-500 dark:fill-sky-500/15 dark:stroke-sky-400"
                        : "fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-white/15"
                    }`}
                    strokeWidth="1.6"
                  />
                  <circle
                    cx="170"
                    cy="40"
                    r="4.5"
                    className={
                      activeNode === "system"
                        ? "fill-sky-500 dark:fill-sky-400"
                        : "fill-slate-300 dark:fill-slate-600"
                    }
                  />
                  <text
                    x="181"
                    y="44"
                    className="fill-[#0A1426] text-[10.5px] font-semibold dark:fill-slate-200"
                  >
                    System Design
                  </text>
                </g>

                {/* Architecture */}
                <g
                  onMouseEnter={() => setActiveNode("arch")}
                  onClick={() => setActiveNode("arch")}
                  className="cursor-pointer"
                >
                  <rect
                    x="154"
                    y="114"
                    width="120"
                    height="44"
                    rx="10"
                    className={`transition-colors ${
                      activeNode === "arch"
                        ? "fill-sky-50 stroke-sky-500 dark:fill-sky-500/15 dark:stroke-sky-400"
                        : "fill-white stroke-slate-200 dark:fill-slate-900 dark:stroke-white/15"
                    }`}
                    strokeWidth="1.75"
                  />
                  <circle cx="170" cy="136" r="4.5" className="fill-sky-500 dark:fill-sky-400" />
                  <text
                    x="181"
                    y="140"
                    className="fill-sky-900 text-[10.5px] font-semibold dark:fill-sky-200"
                  >
                    Architecture
                  </text>
                </g>

                {/* Staff Lead */}
                <g
                  onMouseEnter={() => setActiveNode("lead")}
                  onClick={() => setActiveNode("lead")}
                  className="cursor-pointer"
                >
                  <rect
                    x="312"
                    y="66"
                    width="82"
                    height="44"
                    rx="10"
                    className={`transition-colors ${
                      activeNode === "lead"
                        ? "fill-sky-600 dark:fill-sky-400"
                        : "fill-[#0A1426] dark:fill-white"
                    }`}
                  />
                  <text
                    x="353"
                    y="92"
                    textAnchor="middle"
                    className={`text-[10.5px] font-semibold ${
                      activeNode === "lead"
                        ? "fill-white dark:fill-[#0A1426]"
                        : "fill-white dark:fill-[#0A1426]"
                    }`}
                  >
                    Staff Lead
                  </text>
                </g>
              </svg>

              {/* Dynamic hover/tap detail caption */}
              <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] leading-snug text-slate-600 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">
                <strong className="text-[#0A1426] dark:text-white">
                  {ROADMAP_NODES[activeNode].title}:
                </strong>{" "}
                {ROADMAP_NODES[activeNode].detail}
              </div>
            </div>
          </div>

          {/* Card 3: Mock Interview Performance Sparkline (5 cols) */}
          <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(10,20,38,0.03)] transition-all hover:border-sky-300/80 hover:shadow-[0_20px_50px_-28px_rgba(10,20,38,0.18)] sm:rounded-3xl sm:p-8 lg:col-span-5 dark:border-white/10 dark:bg-slate-900/55 dark:hover:border-sky-500/35">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  03 · Interview Prep
                </span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0A1426] sm:text-2xl dark:text-white">
                  Track every rehearsal
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Adaptive quizzes and instant feedback that quantify how much
                  sharper you get each session.
                </p>
              </div>
              <Link
                href="/interview"
                aria-label="Open Interview Prep"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all group-hover:border-sky-500 group-hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:group-hover:border-sky-400 dark:group-hover:text-sky-300"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-4 dark:border-white/[0.08] dark:bg-[#0B1120]">
              <div className="flex items-baseline justify-between">
                <div>
                  <span
                    ref={readinessNumRef}
                    className="font-display text-3xl text-[#0A1426] tabular-nums dark:text-white"
                  >
                    92%
                  </span>
                  <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                    Readiness score
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <TrendingUp className="h-3 w-3" />
                  +30%
                </span>
              </div>

              <svg
                viewBox="0 0 320 96"
                className="h-20 w-full overflow-visible"
                role="img"
                aria-label="Interview readiness trend rising from 62% to 92%"
              >
                <defs>
                  <linearGradient id="readinessGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0284C7" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#0284C7" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="20" x2="320" y2="20" stroke="currentColor" strokeDasharray="3 4" className="text-slate-200 dark:text-white/10" />
                <line x1="0" y1="54" x2="320" y2="54" stroke="currentColor" strokeDasharray="3 4" className="text-slate-200 dark:text-white/10" />
                <path
                  d="M 8 76 C 48 70, 72 58, 108 54 C 150 49, 178 36, 214 30 C 250 24, 282 18, 312 12 L 312 90 L 8 90 Z"
                  fill="url(#readinessGrad)"
                />
                <path
                  ref={sparkRef}
                  pathLength={100}
                  strokeDasharray="100"
                  strokeDashoffset="0"
                  d="M 8 76 C 48 70, 72 58, 108 54 C 150 49, 178 36, 214 30 C 250 24, 282 18, 312 12"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  className="dark:stroke-sky-400"
                />
                {[
                  { x: 8, y: 76 },
                  { x: 108, y: 54 },
                  { x: 214, y: 30 },
                  { x: 312, y: 12 },
                ].map((pt, i) => (
                  <circle
                    key={i}
                    cx={pt.x}
                    cy={pt.y}
                    r={i === 3 ? "5" : "3.5"}
                    className={
                      i === 3
                        ? "fill-sky-600 stroke-white dark:fill-sky-400 dark:stroke-slate-900"
                        : "fill-white stroke-sky-600 dark:fill-slate-900 dark:stroke-sky-400"
                    }
                    strokeWidth="2"
                  />
                ))}
              </svg>

              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-[11.5px] text-slate-700 dark:border-white/10 dark:bg-slate-900 dark:text-slate-300">
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                <span>Strong STAR structure — +12% clarity.</span>
              </div>
            </div>
          </div>

          {/* Card 4: Live Interactive Industry Insights (Wide 7 cols) */}
          <div className="group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_2px_rgba(10,20,38,0.03)] transition-all hover:border-sky-300/80 hover:shadow-[0_20px_50px_-28px_rgba(10,20,38,0.18)] sm:rounded-3xl sm:p-8 lg:col-span-7 dark:border-white/10 dark:bg-slate-900/55 dark:hover:border-sky-500/35">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-400">
                  04 · Industry Insights
                </span>
                <h3 className="mt-2 text-xl font-semibold tracking-tight text-[#0A1426] sm:text-2xl dark:text-white">
                  Weekly market &amp; salary intelligence
                </h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Click any level below to inspect live compensation demand and
                  top hiring skills.
                </p>
              </div>
              <Link
                href="/dashboard"
                aria-label="Open Industry Insights"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-all group-hover:border-sky-500 group-hover:text-sky-600 dark:border-white/10 dark:text-slate-300 dark:group-hover:border-sky-400 dark:group-hover:text-sky-300"
              >
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 rounded-2xl border border-slate-200/80 bg-[#F7F9FC] p-4 sm:grid-cols-12 sm:items-center sm:p-5 dark:border-white/[0.08] dark:bg-[#0B1120]">
              {/* Interactive Horizontal Salary Bars */}
              <div className="space-y-2.5 sm:col-span-7">
                {SALARY_BANDS.map((band, idx) => {
                  const isActive = activeBand === band.id;
                  return (
                    <button
                      key={band.id}
                      type="button"
                      onClick={() => setActiveBand(band.id)}
                      onMouseEnter={() => setActiveBand(band.id)}
                      className={`w-full rounded-xl p-2 text-left transition-colors ${
                        isActive
                          ? "bg-white shadow-xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-white/15"
                          : "hover:bg-white/60 dark:hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span
                          className={`font-medium ${
                            isActive
                              ? "text-[#0A1426] dark:text-white"
                              : "text-slate-600 dark:text-slate-300"
                          }`}
                        >
                          {band.tier}
                        </span>
                        <span className="font-semibold text-[#0A1426] tabular-nums dark:text-white">
                          {band.range}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                        <div
                          ref={(el) => {
                            barRefs.current[idx] = el;
                          }}
                          className={`h-full rounded-full ${band.color}`}
                          style={{ width: `${band.pct}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Market Snapshot Card */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:col-span-5 dark:border-white/10 dark:bg-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500 dark:text-slate-400">
                    {selectedBand.tier} Demand
                  </span>
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </div>
                <div>
                  <p className="font-display text-3xl leading-none text-[#0A1426] tabular-nums dark:text-white">
                    {selectedBand.growth}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {selectedBand.label}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5 dark:border-white/10">
                  {selectedBand.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700 dark:bg-white/[0.06] dark:text-slate-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
