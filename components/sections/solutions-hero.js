"use client";

import { useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Building2,
  ChevronDown,
  ClipboardList,
  Compass,
  Layers,
  PackageCheck,
} from "lucide-react";
import CtaLink from "@/components/ui/cta-link";
import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { useLanguage } from "@/lib/LanguageContext";

const FRAMEWORK_STAGES = [
  {
    key: "stage1",
    Icon: Building2,
    iconBoxClass: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
    labelClass: "text-blue-700 dark:text-blue-300",
    cardBorderClass: "border-blue-500/25 dark:border-blue-400/25",
    connectorClass: "text-blue-500/60 dark:text-blue-400/60",
  },
  {
    key: "stage2",
    Icon: ClipboardList,
    iconBoxClass: "bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-400",
    labelClass: "text-cyan-700 dark:text-cyan-300",
    cardBorderClass: "border-cyan-500/25 dark:border-cyan-400/25",
    connectorClass: "text-cyan-500/60 dark:text-cyan-400/60",
  },
  {
    key: "stage3",
    Icon: Layers,
    iconBoxClass: "bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400",
    labelClass: "text-blue-700 dark:text-blue-300",
    cardBorderClass: "border-blue-500/25 dark:border-blue-400/25",
    connectorClass: "text-blue-500/60 dark:text-blue-400/60",
  },
  {
    key: "stage4",
    Icon: PackageCheck,
    iconBoxClass: "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400",
    labelClass: "text-emerald-700 dark:text-emerald-300",
    cardBorderClass: "border-emerald-500/25 dark:border-emerald-400/25",
    connectorClass: "text-emerald-500/60 dark:text-emerald-400/60",
  },
];

/**
 * SOL-01: Solutions Hero (Family A — bg-brand-base).
 * Two-column desktop Hero with localized narrative and the informational
 * Client Solution Framework four-stage engineering schematic.
 */
export default function SolutionsHero() {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();

  const handleExploreClick = (e) => {
    e.preventDefault();
    const targetEl = document.getElementById("solutions-target-audiences");
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
      if (typeof window !== "undefined" && window.history?.pushState) {
        window.history.pushState(null, "", "#solutions-target-audiences");
      } else {
        window.location.hash = "solutions-target-audiences";
      }
    }
  };

  return (
    <section
      id="solutions-hero"
      data-section-code="SOL-01"
      data-bg-family="A"
      aria-labelledby="solutions-hero-heading"
      className="scroll-mt-28 relative w-full overflow-hidden bg-brand-base pt-16 pb-16 md:pt-24 md:pb-24 lg:pt-28 lg:pb-32 border-b border-brand-border/60 transition-colors"
    >
      <EngineeringBackdrop variant="base" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 xl:gap-16 items-center">
          {/* LEFT COLUMN (55–60%): Narrative, CTAs & Technical Strip */}
          <div className="lg:col-span-7 flex flex-col items-start text-left min-w-0">
            <div className="mb-6">
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-blue-500/30 dark:border-blue-400/30 bg-blue-500/10 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-mono text-caption font-bold tracking-wider shadow-sm">
                <Compass className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                <span className="break-words">{t("solutions.hero.eyebrow")}</span>
              </div>
            </div>

            <h1
              id="solutions-hero-heading"
              className="text-4xl sm:text-[44px] lg:text-[46px] xl:text-display font-extrabold tracking-tight text-brand-textPrimary leading-[1.12] sm:leading-[1.12] lg:leading-[1.13] xl:leading-[1.14] mb-5 break-words"
            >
              <span>{t("solutions.hero.heading_main")}</span>{" "}
              <br className="hidden sm:inline" />
              <span className="text-brand-primary">
                {t("solutions.hero.heading_accent")}
              </span>
            </h1>

            <p className="text-[17px] sm:text-lead text-brand-textSecondary max-w-2xl font-normal leading-relaxed mb-8 break-words">
              {t("solutions.hero.description")}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-9">
              <CtaLink
                href="#solutions-target-audiences"
                variant="primary"
                onClick={handleExploreClick}
                icon={
                  <ChevronDown
                    className="w-4 h-4 ml-1.5 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                }
              >
                {t("solutions.hero.cta_primary")}
              </CtaLink>

              <CtaLink
                href="/contact"
                variant="secondary"
                icon={
                  <ArrowRight
                    className="w-4 h-4 ml-1.5 text-brand-textSecondary group-hover:text-brand-primary transition-transform duration-200 group-hover:translate-x-0.5 shrink-0"
                    aria-hidden="true"
                  />
                }
              >
                {t("solutions.hero.cta_secondary")}
              </CtaLink>
            </div>

            <div className="w-full pt-6 border-t border-brand-border/60">
              <p className="text-caption font-mono font-semibold tracking-wider text-brand-textSecondary break-words">
                {t("solutions.hero.bottom_strip")}
              </p>
            </div>
          </div>

          {/* RIGHT COLUMN (40–45%): Client Solution Framework Schematic */}
          <div className="lg:col-span-5 min-w-0">
            <div
              data-testid="client-solution-framework"
              className="rounded-2xl border border-brand-border bg-brand-surface/95 dark:bg-slate-900/90 p-5 sm:p-6 shadow-lg backdrop-blur-md"
            >
              {/* Panel Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-brand-border/80">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-textPrimary break-words">
                  {t("solutions.hero.framework.title")}
                </span>
                <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-brand-primary shrink-0">
                  {t("solutions.hero.framework.identifier")}
                </span>
              </div>

              {/* Four Connected Stages */}
              <ol className="space-y-1.5">
                {FRAMEWORK_STAGES.map((stage, idx) => {
                  const Icon = stage.Icon;
                  const isLast = idx === FRAMEWORK_STAGES.length - 1;
                  return (
                    <li key={stage.key} className="flex flex-col">
                      <div
                        className={`flex items-center gap-3.5 rounded-xl border ${stage.cardBorderClass} bg-brand-base p-3.5 shadow-xs`}
                      >
                        <div
                          className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${stage.iconBoxClass}`}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[11px] font-mono font-bold tracking-wider uppercase ${stage.labelClass}`}>
                              {t(`solutions.hero.framework.${stage.key}.label`)}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-brand-textPrimary leading-snug break-words">
                            {t(`solutions.hero.framework.${stage.key}.title`)}
                          </p>
                          <p className="text-xs text-brand-textSecondary leading-snug break-words">
                            {t(`solutions.hero.framework.${stage.key}.description`)}
                          </p>
                        </div>
                      </div>

                      {!isLast && (
                        <div className="flex items-center justify-center py-0.5" aria-hidden="true">
                          <ArrowDown className={`w-3.5 h-3.5 ${stage.connectorClass}`} />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
