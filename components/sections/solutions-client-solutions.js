"use client";

import SolutionsSectionShell from "@/components/sections/solutions-section-shell";
import { useLanguage } from "@/lib/LanguageContext";
import { getPublishedAudienceSolutions } from "@/lib/data/solutionsData";

/**
 * SOL-03: Client Solutions (Family A — bg-brand-base).
 */
export default function SolutionsClientSolutions({ audiences = getPublishedAudienceSolutions() }) {
  const { t } = useLanguage();
  const published = Array.isArray(audiences) ? audiences : [];

  return (
    <SolutionsSectionShell
      id="solutions-client-solutions"
      code="SOL-03"
      family="A"
      titleKey="solutions.sections.client_solutions.title"
      descKey="solutions.sections.client_solutions.placeholder"
    >
      {published.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {published.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-brand-border bg-brand-surface p-6 space-y-2"
            >
              <h3 className="text-lg font-bold text-brand-textPrimary">{t(item.titleKey)}</h3>
              <p className="text-sm text-brand-textSecondary">{t(item.descriptionKey)}</p>
            </article>
          ))}
        </div>
      ) : null}
    </SolutionsSectionShell>
  );
}
