"use client";

import SolutionsSectionShell from "@/components/sections/solutions-section-shell";
import { useLanguage } from "@/lib/LanguageContext";
import { PROVISIONAL_AUDIENCE_GROUPS } from "@/lib/data/solutionsData";

/**
 * SOL-02: Target Audiences (Family B — bg-brand-surface).
 * Renders the provisional 4-group, 12-category working taxonomy.
 */
export default function SolutionsTargetAudiences() {
  const { t } = useLanguage();

  return (
    <SolutionsSectionShell
      id="solutions-target-audiences"
      code="SOL-02"
      family="B"
      titleKey="solutions.sections.target_audiences.title"
      descKey="solutions.sections.target_audiences.placeholder"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {PROVISIONAL_AUDIENCE_GROUPS.map((group) => (
          <div
            key={group.id}
            id={`audience-${group.id}`}
            className="rounded-2xl border border-brand-border bg-brand-base p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-base sm:text-lg font-bold text-brand-textPrimary">
                {t(group.titleKey)}
              </h3>
              <span className="shrink-0 rounded-full border border-brand-border bg-brand-surface px-2.5 py-0.5 text-[11px] font-mono text-brand-primary">
                {group.code}
              </span>
            </div>
            <ul className="space-y-2">
              {group.categories.map((cat) => (
                <li
                  key={cat.id}
                  id={`audience-${cat.id}`}
                  className="flex items-center gap-2.5 text-sm text-brand-textSecondary"
                >
                  <span className="font-mono text-xs font-semibold text-brand-primary">
                    {cat.code}
                  </span>
                  <span>{t(cat.labelKey)}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </SolutionsSectionShell>
  );
}
