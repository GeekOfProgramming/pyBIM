"use client";

import { useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronDown,
  ChevronRight,
  DraftingCompass,
  HardHat,
  ScanLine,
  ShieldCheck,
} from "lucide-react";
import CtaLink from "@/components/ui/cta-link";
import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { useLanguage } from "@/lib/LanguageContext";
import { PROVISIONAL_AUDIENCE_GROUPS } from "@/lib/data/solutionsData";

const GROUP_ICONS = {
  DraftingCompass,
  HardHat,
  ShieldCheck,
  ScanLine,
};

/**
 * SOL-02: Target Audiences (Family B — bg-brand-surface).
 * Interactive 4-group, 12-category audience classification section.
 */
export default function SolutionsTargetAudiences() {
  const { t } = useLanguage();
  const shouldReduceMotion = useReducedMotion();
  const [selectedGroupId, setSelectedGroupId] = useState(
    PROVISIONAL_AUDIENCE_GROUPS[0]?.id || "group-a"
  );

  const activeGroup =
    PROVISIONAL_AUDIENCE_GROUPS.find((g) => g.id === selectedGroupId) ||
    PROVISIONAL_AUDIENCE_GROUPS[0];

  const ActiveIcon = GROUP_ICONS[activeGroup?.icon] || DraftingCompass;

  const handleExploreSolutionsClick = (e) => {
    e.preventDefault();
    const targetEl = document.getElementById("solutions-client-solutions");
    if (targetEl) {
      targetEl.scrollIntoView({
        behavior: shouldReduceMotion ? "auto" : "smooth",
        block: "start",
      });
      if (typeof window !== "undefined" && window.history?.pushState) {
        window.history.pushState(null, "", "#solutions-client-solutions");
      } else {
        window.location.hash = "solutions-client-solutions";
      }
    }
  };

  return (
    <section
      id="solutions-target-audiences"
      data-section-code="SOL-02"
      data-bg-family="B"
      aria-labelledby="solutions-audiences-heading"
      className="scroll-mt-28 relative w-full bg-brand-surface py-20 lg:py-28 border-b border-brand-border overflow-hidden transition-colors"
    >
      <EngineeringBackdrop variant="surface" />

      <div className="relative z-10 mx-auto max-w-7xl px-6 lg:px-8 space-y-10 lg:space-y-12">
        {/* SECTION HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-3xl space-y-4 min-w-0">
            <div className="flex items-center gap-3">
              <span className="h-px bg-brand-primary w-8 sm:w-12 shrink-0" aria-hidden="true" />
              <span className="text-caption font-mono font-bold text-brand-primary tracking-wider uppercase break-words">
                {t("solutions.audiences.eyebrow")}
              </span>
            </div>

            <h2
              id="solutions-audiences-heading"
              className="text-3xl sm:text-[34px] lg:text-section font-extrabold tracking-tight text-brand-textPrimary leading-[1.2] break-words"
            >
              <span>{t("solutions.audiences.heading_main")}</span>{" "}
              <span className="text-brand-primary">
                {t("solutions.audiences.heading_accent")}
              </span>
            </h2>

            <p className="text-[17px] sm:text-lead text-brand-textSecondary leading-relaxed break-words">
              {t("solutions.audiences.description")}
            </p>
          </div>

          <div className="shrink-0">
            <span className="inline-flex items-center rounded-full border border-brand-border bg-brand-base px-4 py-1.5 text-xs font-mono font-semibold uppercase tracking-wider text-brand-textSecondary shadow-xs">
              {t("solutions.audiences.summary")}
            </span>
          </div>
        </div>

        {/* MAIN INTERACTIVE AREA: Left Group Selector (40%) + Right Detail Panel (60%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT COLUMN: Four Vertically Arranged Group Selectors */}
          <div
            role="group"
            aria-label={t("solutions.audiences.selector_aria_label")}
            className="lg:col-span-5 flex flex-col gap-3 min-w-0"
          >
            {PROVISIONAL_AUDIENCE_GROUPS.map((group) => {
              const isSelected = group.id === activeGroup.id;
              const GroupIcon = GROUP_ICONS[group.icon] || DraftingCompass;
              const categoryCount = group.categories.length;

              return (
                <button
                  key={group.id}
                  type="button"
                  data-group-id={group.id}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`group w-full text-left rounded-2xl border p-4 sm:p-5 transition-all duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected
                      ? "bg-brand-base border-brand-primary shadow-md ring-1 ring-brand-primary/20"
                      : "bg-brand-base/70 hover:bg-brand-base border-brand-border hover:border-brand-primary/40 shadow-xs"
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? "bg-brand-primary/10 border-brand-primary/30 text-brand-primary"
                          : "bg-brand-surface border-brand-border text-brand-textSecondary group-hover:text-brand-primary"
                      }`}
                    >
                      <GroupIcon className="w-5 h-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-[11px] font-mono font-bold uppercase tracking-wider ${
                            isSelected ? "text-brand-primary" : "text-brand-textSecondary"
                          }`}
                        >
                          {group.code}
                        </span>
                        <span className="text-[11px] font-mono text-brand-textSecondary">
                          · {categoryCount} {t("solutions.audiences.categories_word")}
                        </span>
                      </div>
                      <p className="text-base font-bold text-brand-textPrimary leading-snug break-words">
                        {t(group.titleKey)}
                      </p>
                    </div>
                  </div>

                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform motion-reduce:transition-none ${
                      isSelected
                        ? "text-brand-primary translate-x-0.5"
                        : "text-brand-textSecondary/60 group-hover:text-brand-primary"
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Technical Detail Panel */}
          <div
            data-testid="audience-detail-panel"
            data-selected-group={activeGroup.id}
            className="lg:col-span-7 rounded-2xl border border-brand-border bg-brand-base p-6 sm:p-8 shadow-md min-w-0 space-y-6"
          >
            {/* Panel Header Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-brand-border/80">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-brand-primary">
                {t("solutions.audiences.panel_identifier")}
              </span>
              <span className="text-xs font-mono font-semibold uppercase tracking-widest text-brand-textSecondary">
                {activeGroup.code} · 0{activeGroup.categories.length}
              </span>
            </div>

            {/* Selected Group Overview */}
            <div className="flex items-start gap-4 min-w-0">
              <div className="w-11 h-11 rounded-xl border border-brand-primary/30 bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0">
                <ActiveIcon className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 space-y-1.5">
                <h3 className="text-xl sm:text-2xl font-bold text-brand-textPrimary leading-snug break-words">
                  {t(activeGroup.titleKey)}
                </h3>
                <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed break-words">
                  {t(activeGroup.descriptionKey)}
                </p>
              </div>
            </div>

            {/* Non-interactive Audience Category List */}
            <div className="space-y-3">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-brand-textSecondary">
                {t("solutions.audiences.detail_categories_heading")}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeGroup.categories.map((cat) => (
                  <li
                    key={cat.id}
                    id={`audience-${cat.id}`}
                    className="flex items-center gap-3 rounded-xl border border-brand-border bg-brand-surface/70 px-4 py-3 min-w-0"
                  >
                    <span className="font-mono text-xs font-bold text-brand-primary shrink-0">
                      {cat.code}
                    </span>
                    <span className="text-sm font-semibold text-brand-textPrimary leading-snug break-words">
                      {t(cat.labelKey)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA to SOL-03 */}
            <div className="pt-4 border-t border-brand-border/80 flex flex-wrap items-center justify-between gap-4">
              <CtaLink
                href="#solutions-client-solutions"
                variant="primary"
                onClick={handleExploreSolutionsClick}
                icon={
                  <ChevronDown
                    className="w-4 h-4 ml-1.5 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                }
              >
                {t("solutions.audiences.cta_solutions")}
              </CtaLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
