import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, FileSearch } from "lucide-react";
import { Button } from "./ui/button";
import HeroParallax from "./home/hero-parallax";

const STATS = [
  { value: "50+", label: "Industries" },
  { value: "1,000+", label: "Interview prompts" },
  { value: "95%", label: "Success rate" },
];

const CAPABILITIES = [
  "ATS Diagnostics",
  "Mock Interviews",
  "Career Roadmaps",
];

const HeroSection = () => {
  return (
    <section
      aria-label="Hero"
      className="relative isolate w-full overflow-x-clip border-b border-border/70 bg-[#FAFBFD] pt-22 pb-12 transition-colors sm:pt-28 sm:pb-16 lg:min-h-[100svh] lg:flex lg:items-center lg:pt-24 lg:pb-16 dark:bg-[#090D16]"
    >
      {/* Restrained architectural backdrop (zero horizontal overflow) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        {/* Soft atmospheric depth wash */}
        <div className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full bg-sky-200/35 blur-[110px] dark:bg-sky-500/12" />
        <div className="absolute bottom-[-160px] left-[-10%] h-[420px] w-[420px] rounded-full bg-slate-200/55 blur-[100px] dark:bg-blue-900/20" />
        {/* Delicate dot texture concentrated gently behind the showcase */}
        <div
          className="absolute inset-0 opacity-[0.14] dark:opacity-[0.12]"
          style={{
            backgroundImage:
              "radial-gradient(circle, currentColor 0.8px, transparent 0.8px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 60% 65% at 78% 45%, black 0%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 65% at 78% 45%, black 0%, transparent 100%)",
          }}
        />
        {/* Clean vertical hairline accent on wide screens */}
        <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-7xl px-8">
          <div className="h-full border-x border-slate-200/60 dark:border-white/[0.04]" />
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 md:gap-12 lg:grid-cols-12 lg:gap-12 xl:gap-16">
          {/* Left Column — Editorial Copy */}
          <div className="flex flex-col items-start text-left lg:col-span-5">
            {/* Minimalist eyebrow */}
            <div className="hero-reveal mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 sm:mb-6 dark:text-slate-400">
              <span className="h-px w-7 bg-sky-600 dark:bg-sky-400" />
              <span>Career Intelligence</span>
            </div>

            {/* Display headline — Instrument Serif with crisp italic emphasis */}
            <h1 className="hero-reveal hero-reveal-delay-1 font-display text-[2.85rem] font-normal leading-[0.98] tracking-[-0.025em] text-[#0A1426] sm:text-6xl lg:text-[4.25rem] xl:text-[5rem] dark:text-slate-50">
              Land the role you&apos;ve been{" "}
              <span className="italic text-sky-600 dark:text-sky-400">
                working
              </span>{" "}
              toward.
            </h1>

            {/* Concise value proposition */}
            <p className="hero-reveal hero-reveal-delay-2 mt-5 max-w-[44ch] text-[0.975rem] leading-[1.65] text-slate-600 sm:mt-6 sm:text-[1.0625rem] dark:text-slate-300/90">
              Turn rough drafts into interview-ready resumes, practice with
              role-specific coaching, and follow a roadmap tailored to where
              you&apos;re headed.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="hero-reveal hero-reveal-delay-3 mt-7 flex w-full flex-col gap-3 sm:mt-8 sm:w-auto sm:flex-row sm:items-center">
              <Button
                asChild
                size="lg"
                className="group h-12 w-full rounded-full bg-[#0A1426] px-7 text-[0.9375rem] font-medium text-white shadow-sm transition-all duration-200 hover:bg-[#152440] sm:w-auto dark:bg-white dark:text-[#0A1426] dark:hover:bg-slate-200"
              >
                <Link href="/dashboard">
                  <span>Start Free</span>
                  <ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 w-full rounded-full border-slate-300 bg-white/80 px-6 text-[0.9375rem] font-medium text-slate-800 backdrop-blur-sm transition-colors hover:border-slate-400 hover:bg-white sm:w-auto dark:border-white/15 dark:bg-white/[0.04] dark:text-slate-100 dark:hover:border-white/30 dark:hover:bg-white/[0.08]"
              >
                <Link href="/resume-analyzer/upload">
                  <FileSearch className="mr-1.5 h-4 w-4 text-sky-600 dark:text-sky-400" />
                  <span>Analyze Resume</span>
                </Link>
              </Button>
            </div>

            {/* Grounded editorial hairline metrics */}
            <dl className="hero-reveal hero-reveal-delay-3 mt-7 grid w-full max-w-md grid-cols-3 gap-4 border-t border-slate-200/90 pt-5 sm:mt-11 sm:gap-6 sm:pt-6 dark:border-white/10">
              {STATS.map((stat) => (
                <div key={stat.label} className="min-w-0">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-display text-[1.85rem] leading-none tracking-[-0.02em] text-[#0A1426] tabular-nums sm:text-[2.15rem] dark:text-white">
                    {stat.value}
                  </dd>
                  <p className="mt-1.5 text-[11px] font-medium leading-tight tracking-wide text-slate-500 sm:text-xs dark:text-slate-400">
                    {stat.label}
                  </p>
                </div>
              ))}
            </dl>
          </div>

          {/* Right Column — Architectural Framed Hero Showcase */}
          <div className="hero-reveal hero-reveal-delay-2 w-full min-w-0 lg:col-span-7">
            <HeroParallax>
            <div className="relative rounded-2xl border border-slate-200/90 bg-white/85 p-2 shadow-[0_24px_64px_-24px_rgba(10,20,38,0.22)] backdrop-blur-sm sm:rounded-[26px] sm:p-2.5 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-[0_28px_80px_-28px_rgba(0,0,0,0.85),0_0_0_1px_rgba(56,189,248,0.08)]">
              {/* Minimal top editorial frame bar */}
              <div className="flex items-center justify-between px-2.5 pb-2 pt-1 sm:px-3 sm:pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-sky-500 dark:bg-sky-400" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-700 dark:text-slate-200">
                    Gensync Workspace
                  </span>
                </div>
                <span className="hidden text-[11px] font-medium tracking-wide text-slate-500 sm:inline dark:text-slate-400">
                  AI Career Co-Pilot
                </span>
              </div>

              {/* Clean full-bleed responsive photo (never flares horizontally) */}
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#071529] sm:aspect-[16/9.7] sm:rounded-[18px]">
                <Image
                  src="/banner.jpeg"
                  alt="AI career advisor reviewing a resume alongside a smiling professional"
                  fill
                  priority
                  sizes="(max-width: 1023px) 100vw, (max-width: 1280px) 58vw, 720px"
                  className="object-cover object-[50%_18%] transition-transform duration-700 ease-out hover:scale-[1.02]"
                />
                {/* Soft bottom scrim strictly for crisp caption legibility */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050C18]/85 via-[#050C18]/35 to-transparent"
                />
                {/* Unobstructed bottom capability strip */}
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-start px-3 py-2.5 sm:px-5 sm:py-3.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[9.5px] font-medium tracking-[0.04em] text-slate-100/95 sm:gap-x-2.5 sm:text-xs sm:tracking-[0.06em]">
                    {CAPABILITIES.map((item, idx) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 whitespace-nowrap sm:gap-2.5"
                      >
                        {idx > 0 && (
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 rounded-full bg-sky-400/80"
                          />
                        )}
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Subtle editorial caption below frame */}
            <p className="mt-3 px-1 text-right text-[11px] tracking-wide text-slate-500 dark:text-slate-400">
              Built for job seekers, engineers, and career switchers.
            </p>
            </HeroParallax>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
