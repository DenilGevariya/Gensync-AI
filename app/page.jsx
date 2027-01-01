import HeroSection from "@/components/hero";
import ScrollProgressBar from "@/components/home/scroll-progress-bar";
import RoleStrip from "@/components/home/role-strip";
import BentoFeatures from "@/components/home/bento-features";
import VisualStats from "@/components/home/visual-stats";
import ResumeCompare from "@/components/home/resume-compare";
import HowItWorks from "@/components/home/how-it-works";
import CtaBanner from "@/components/home/cta-banner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { faqs } from "@/data/faqs";

export default function Home() {
  return (
    <div className="w-full overflow-x-clip">
      <ScrollProgressBar />
      <HeroSection />
      <RoleStrip />
      <BentoFeatures />
      <VisualStats />
      <ResumeCompare />
      <HowItWorks />

      {/* Editorial FAQ Section with sticky title */}
      <section
        aria-labelledby="faq-heading"
        className="w-full border-t border-border/70 bg-white/75 py-20 sm:py-24 dark:bg-[#0B101B]"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
            <div className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
              <span className="h-px w-7 bg-sky-600 dark:bg-sky-400" />
              <span>FAQ</span>
            </div>
            <h2
              id="faq-heading"
              className="font-display text-4xl font-normal leading-[1.03] tracking-[-0.025em] text-[#0A1426] sm:text-5xl dark:text-slate-50"
            >
              Common{" "}
              <span className="italic text-sky-600 dark:text-sky-400">
                questions.
              </span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Quick answers about how GensyncAI keeps your data safe, updates
              market insights, and adapts to your role.
            </p>
          </div>

          <div className="lg:col-span-8">
            <Accordion
              type="single"
              collapsible
              className="w-full divide-y divide-slate-200/80 border-y border-slate-200/80 dark:divide-white/10 dark:border-white/10"
            >
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border-none"
                >
                  <AccordionTrigger className="py-5 text-left text-[0.975rem] font-semibold text-[#0A1426] hover:no-underline sm:text-base dark:text-slate-100">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <CtaBanner />
    </div>
  );
}
