"use client";

import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { useLanguage } from "@/lib/LanguageContext";

/**
 * Shared section wrapper for Solutions sections enforcing Design System
 * alternating Family A (bg-brand-base) and Family B (bg-brand-surface)
 * backgrounds, consistent padding, and dev-preview placeholder framing.
 */
export default function SolutionsSectionShell({
  id,
  code,
  family = "A",
  titleKey,
  descKey,
  children,
}) {
  const { t } = useLanguage();
  const isFamilyB = family === "B";
  const bgClass = isFamilyB ? "bg-brand-surface" : "bg-brand-base";
  const cardBgClass = isFamilyB ? "bg-brand-base" : "bg-brand-surface";
  const backdropVariant = isFamilyB ? "surface" : "base";

  return (
    <section
      id={id}
      data-section-code={code}
      data-bg-family={family}
      className={`scroll-mt-28 relative w-full ${bgClass} border-b border-brand-border overflow-hidden`}
    >
      <EngineeringBackdrop variant={backdropVariant} />
      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 py-14 sm:py-16 space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-primary">
            {t("solutions.status.provisional_badge")} · {code}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-textPrimary tracking-tight">
            {t(titleKey)}
          </h2>
          {descKey && (
            <p className="max-w-3xl text-sm sm:text-base text-brand-textSecondary leading-relaxed">
              {t(descKey)}
            </p>
          )}
        </div>

        {children || (
          <div className={`rounded-2xl border border-dashed border-brand-border ${cardBgClass} p-6 sm:p-8`}>
            <p className="text-sm text-brand-textSecondary">
              {t("solutions.status.unpublished_notice")}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
