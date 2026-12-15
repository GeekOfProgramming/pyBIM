"use client";

import CtaLink from "@/components/ui/cta-link";
import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { useLanguage } from "@/lib/LanguageContext";
import { getPublishedAudienceSolutions } from "@/lib/data/solutionsData";

/**
 * Reusable page layout foundation for future Audience-Specific Solutions.
 * Not mounted on a public route until audience research and copy are approved.
 */
export default function SolutionsPageLayout({ audiences = getPublishedAudienceSolutions() }) {
  const { t, getLocalizedUrl } = useLanguage();
  const publishedAudiences = Array.isArray(audiences) ? audiences : [];

  return (
    <div className="w-full">
      {/* Section 1 (Family A): Foundation Header */}
      <section
        id="solutions-overview"
        className="scroll-mt-28 relative w-full bg-brand-base border-b border-brand-border overflow-hidden"
      >
        <EngineeringBackdrop variant="base" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 py-16 sm:py-20 space-y-4">
          <p className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-primary">
            {t("solutions.meta.eyebrow")}
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-brand-textPrimary tracking-tight">
            {t("solutions.meta.title")}
          </h1>
          <p className="max-w-3xl text-base text-brand-textSecondary leading-relaxed">
            {t("solutions.meta.subtitle")}
          </p>
        </div>
      </section>

      {/* Section 2 (Family B): Extensible Audience Directory */}
      <section
        id="solutions-audiences"
        className="scroll-mt-28 relative w-full bg-brand-surface border-b border-brand-border overflow-hidden"
      >
        <EngineeringBackdrop variant="surface" />
        <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 py-14 sm:py-16">
          {publishedAudiences.length === 0 ? (
            <div className="rounded-2xl border border-brand-border bg-brand-base p-6 sm:p-8 space-y-4">
              <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed">
                {t("solutions.status.unpublished_notice")}
              </p>
              <div>
                <CtaLink
                  href={getLocalizedUrl("/contact")}
                  className="inline-flex items-center px-5 py-2.5 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary text-xs sm:text-sm font-semibold transition"
                >
                  {t("solutions.cta.contact")}
                </CtaLink>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {publishedAudiences.map((audience) => (
                <article
                  key={audience.id}
                  id={`audience-${audience.id}`}
                  className="rounded-2xl border border-brand-border bg-brand-base p-6 sm:p-8 space-y-5"
                >
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-brand-textPrimary">
                      {t(audience.titleKey)}
                    </h2>
                    <p className="text-sm text-brand-textSecondary leading-relaxed">
                      {t(audience.descriptionKey)}
                    </p>
                  </div>

                  {audience.needsKeys?.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-primary">
                        {t("solutions.sections.needs_title")}
                      </h3>
                      <ul className="space-y-1 text-sm text-brand-textSecondary">
                        {audience.needsKeys.map((key) => (
                          <li key={key}>{t(key)}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {audience.capabilitiesKeys?.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-primary">
                        {t("solutions.sections.capabilities_title")}
                      </h3>
                      <ul className="space-y-1 text-sm text-brand-textSecondary">
                        {audience.capabilitiesKeys.map((key) => (
                          <li key={key}>{t(key)}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {audience.workflowKeys?.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-primary">
                        {t("solutions.sections.workflows_title")}
                      </h3>
                      <ul className="space-y-1 text-sm text-brand-textSecondary">
                        {audience.workflowKeys.map((key) => (
                          <li key={key}>{t(key)}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {audience.deliverableKeys?.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-primary">
                        {t("solutions.sections.deliverables_title")}
                      </h3>
                      <ul className="space-y-1 text-sm text-brand-textSecondary">
                        {audience.deliverableKeys.map((key) => (
                          <li key={key}>{t(key)}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {audience.evidenceRefs?.length > 0 && (
                    <div className="space-y-1.5">
                      <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-primary">
                        {t("solutions.sections.evidence_title")}
                      </h3>
                      <ul className="space-y-1 text-sm text-brand-textSecondary">
                        {audience.evidenceRefs.map((refItem) => (
                          <li key={refItem}>{t(refItem)}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {audience.contactPathway?.href && (
                    <div className="pt-2 border-t border-brand-border">
                      <CtaLink
                        href={getLocalizedUrl(audience.contactPathway.href)}
                        className="inline-flex items-center px-4 py-2 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary text-xs font-semibold transition"
                      >
                        {t(audience.contactPathway.labelKey || "solutions.cta.contact")}
                      </CtaLink>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
