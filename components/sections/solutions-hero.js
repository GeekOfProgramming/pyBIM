"use client";

import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { useLanguage } from "@/lib/LanguageContext";

/**
 * SOL-01: Solutions Hero (Family A — bg-brand-base).
 * Minimal development-only foundation shell; final Hero design deferred to SOL-01.
 */
export default function SolutionsHero() {
  const { t } = useLanguage();

  return (
    <section
      id="solutions-hero"
      data-section-code="SOL-01"
      data-bg-family="A"
      className="scroll-mt-28 relative w-full bg-brand-base border-b border-brand-border overflow-hidden"
    >
      <EngineeringBackdrop variant="base" />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 py-16 sm:py-20 space-y-4">
        <p className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-primary">
          {t("solutions.meta.eyebrow")} · SOL-01
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold text-brand-textPrimary tracking-tight">
          {t("solutions.meta.title")}
        </h1>
        <p className="max-w-3xl text-base text-brand-textSecondary leading-relaxed">
          {t("solutions.meta.subtitle")}
        </p>
        <div className="pt-2">
          <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-surface px-3 py-1 text-xs font-mono text-brand-textSecondary">
            {t("solutions.sections.hero.placeholder")}
          </span>
        </div>
      </div>
    </section>
  );
}
