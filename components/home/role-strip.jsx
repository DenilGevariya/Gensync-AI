const ROLES = [
  "Software Engineer",
  "Product Manager",
  "Data Scientist",
  "UX Designer",
  "DevOps Engineer",
  "ML Engineer",
  "Frontend Developer",
  "Business Analyst",
  "Cloud Architect",
  "Solutions Engineer",
];

export default function RoleStrip() {
  const repeated = [...ROLES, ...ROLES];
  return (
    <section
      aria-label="Target career roles"
      className="relative w-full overflow-x-clip border-b border-border/70 bg-white/70 py-4 dark:bg-[#0B101B]/80"
    >
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 sm:px-6 lg:px-8">
        <span className="hidden shrink-0 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-slate-500 md:inline dark:text-slate-400">
          Tailored for
        </span>
        <span
          aria-hidden="true"
          className="hidden h-4 w-px shrink-0 bg-border md:inline-block"
        />
        <div
          className="marquee-wrap relative min-w-0 flex-1 overflow-hidden"
          style={{
            maskImage:
              "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
          }}
        >
          <div className="marquee-track items-center gap-8 pr-8">
            {repeated.map((role, idx) => (
              <span
                key={`${role}-${idx}`}
                className="inline-flex shrink-0 items-center gap-8 whitespace-nowrap font-display text-lg tracking-[-0.01em] text-slate-700 sm:text-xl dark:text-slate-300"
              >
                <span>{role}</span>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-sky-500/70"
                />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
