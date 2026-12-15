"use client";

import CtaLink from "@/components/ui/cta-link";
import SolutionsSectionShell from "@/components/sections/solutions-section-shell";
import { useLanguage } from "@/lib/LanguageContext";

/**
 * SOL-08: Final CTA (Family B — bg-brand-surface).
 */
export default function SolutionsFinalCta() {
  const { t, getLocalizedUrl } = useLanguage();

  return (
    <SolutionsSectionShell
      id="solutions-final-cta"
      code="SOL-08"
      family="B"
      titleKey="solutions.sections.final_cta.title"
      descKey="solutions.sections.final_cta.placeholder"
    >
      <div className="rounded-2xl border border-brand-border bg-brand-base p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="text-sm sm:text-base text-brand-textSecondary">
          {t("solutions.status.unpublished_notice")}
        </p>
        <CtaLink
          href={getLocalizedUrl("/contact")}
          className="inline-flex items-center justify-center shrink-0 px-5 py-2.5 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary text-xs sm:text-sm font-semibold transition"
        >
          {t("solutions.cta.contact")}
        </CtaLink>
      </div>
    </SolutionsSectionShell>
  );
}
