"use client";

import { useState, useId } from "react";
import { 
  Workflow, 
  ShieldCheck, 
  Boxes, 
  Layers, 
  Cpu, 
  Eye, 
  CheckCircle2,
  FileCheck2,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import { servicesPageData } from "@/lib/data/servicesPageData";

export default function ServicesEngineeringOutcomes({ data }) {
  const shouldReduceMotion = useReducedMotion();
  const baseId = useId();
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Fallback defaults if data is missing or loading
  const defaultOutcomes = servicesPageData.en.engineeringOutcomes;
  const outcomes = data || defaultOutcomes;

  const columns = outcomes.columns || defaultOutcomes.columns || [];
  const defaultLabels = defaultOutcomes.labels || {};
  const labels = outcomes.labels || defaultLabels;
  const activeColumn = columns[selectedIdx] || columns[0] || {};

  const getOutcomeIcon = (iconKey, className = "w-5 h-5") => {
    switch (iconKey) {
      case "Workflow":
      case "efficiency":
        return <Workflow className={className} aria-hidden="true" />;
      case "ShieldCheck":
      case "quality":
        return <ShieldCheck className={className} aria-hidden="true" />;
      case "Boxes":
      case "integration":
      default:
        return <Boxes className={className} aria-hidden="true" />;
    }
  };

  const getOutcomeAccent = (idx) => {
    switch (idx) {
      case 0:
        return {
          text: "text-brand-primary",
          border: "border-brand-primary",
          ring: "ring-brand-primary/20",
          bg: "bg-brand-primary/10",
          solidBg: "bg-brand-primary",
          lightBorder: "border-brand-primary/30"
        };
      case 1:
        return {
          text: "text-sky-600 dark:text-sky-400",
          border: "border-sky-500",
          ring: "ring-sky-500/20",
          bg: "bg-sky-500/10",
          solidBg: "bg-sky-500",
          lightBorder: "border-sky-500/30"
        };
      case 2:
      default:
        return {
          text: "text-indigo-600 dark:text-indigo-400",
          border: "border-indigo-500",
          ring: "ring-indigo-500/20",
          bg: "bg-indigo-500/10",
          solidBg: "bg-indigo-500",
          lightBorder: "border-indigo-500/30"
        };
    }
  };

  const c1 = labels.outcome1 || defaultLabels.outcome1 || {};
  const c2 = labels.outcome2 || defaultLabels.outcome2 || {};
  const c3 = labels.outcome3 || defaultLabels.outcome3 || {};
  const dc1 = defaultLabels.outcome1 || {};
  const dc2 = defaultLabels.outcome2 || {};
  const dc3 = defaultLabels.outcome3 || {};

  return (
    <section 
      id="engineering-outcomes"
      className="scroll-mt-28 relative py-20 md:py-24 lg:py-28 bg-brand-surface border-b border-brand-border overflow-hidden"
      aria-labelledby={`${baseId}-title`}
    >
      {/* ========================================================================= */}
      {/* BACKGROUND: Family B (Surface) — Soft Architectural Drafting & Tone       */}
      {/* ========================================================================= */}
      <EngineeringBackdrop variant="surface" />

      <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        
        {/* ========================================================================= */}
        {/* SECTION HEADER                                                            */}
        {/* ========================================================================= */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl mb-12 lg:mb-16"
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="h-px bg-brand-primary w-10 md:w-14" aria-hidden="true" />
            <span className="text-caption font-mono font-bold text-brand-primary tracking-wider uppercase">
              {outcomes.tag}
            </span>
          </div>

          <h2 
            id={`${baseId}-title`}
            className="text-3xl sm:text-[34px] lg:text-section font-extrabold text-brand-textPrimary tracking-tight mb-5 leading-[1.2] sm:leading-[1.2] lg:leading-[1.2]"
          >
            {outcomes.headline}
          </h2>

          <p className="text-[17px] sm:text-lead text-brand-textSecondary font-medium leading-relaxed max-w-3xl">
            {outcomes.subtitle}
          </p>
        </motion.div>

        {/* ========================================================================= */}
        {/* DESKTOP: ENGINEERING IMPACT CANVAS (Left 3 Narratives + Right Canvas)      */}
        {/* ========================================================================= */}
        <div className="hidden lg:grid lg:grid-cols-12 gap-8 xl:gap-10 items-start">
          
          {/* ----------------------------------------------------------------------- */}
          {/* LEFT COLUMN (5 COLS): 3 Semantic Articles with Accessible Select Buttons */}
          {/* ----------------------------------------------------------------------- */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {columns.map((col, idx) => {
              const isSelected = selectedIdx === idx;
              const accent = getOutcomeAccent(idx);

              return (
                <article
                  key={col.id || idx}
                  aria-labelledby={`${baseId}-outcome-heading-${idx}`}
                  className={`group p-6 xl:p-7 rounded-2xl transition-all duration-200 relative cursor-pointer ${
                    isSelected
                      ? `bg-brand-cardElevated border-2 ${accent.border} shadow-md ring-2 ${accent.ring}`
                      : "bg-brand-cardElevated/90 border border-brand-border/70 hover:border-brand-border hover:bg-brand-cardElevated"
                  }`}
                >
                  {/* Native Accessible Button Hit Target Spanning Full Card Surface */}
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    aria-labelledby={`${baseId}-outcome-heading-${idx}`}
                    onClick={() => setSelectedIdx(idx)}
                    className="absolute inset-0 w-full h-full rounded-2xl cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 z-10"
                    aria-label={`${col.title} — ${isSelected ? (labels.selectedStatus || defaultLabels.selectedStatus) : (labels.inspectButton || defaultLabels.inspectButton)}`}
                  />

                  {/* Active Indicator Strip */}
                  {isSelected && (
                    <motion.div
                      layoutId={`${baseId}-active-pill`}
                      className={`absolute left-0 top-6 bottom-6 w-1 rounded-r-full ${accent.solidBg} z-20 pointer-events-none`}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
                    />
                  )}

                  <div className="relative z-0 pointer-events-none">
                    {/* Header Row */}
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-xl ${accent.bg} border ${accent.lightBorder} flex items-center justify-center shrink-0`}>
                          {getOutcomeIcon(col.icon || col.id, "w-4 h-4")}
                        </div>
                        <span className={`text-technical font-mono font-bold uppercase tracking-wider ${accent.text}`}>
                          {col.category}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-technical font-mono font-bold text-brand-textSecondary px-2 py-0.5 rounded bg-brand-surface border border-brand-border">
                          {col.num || `0${idx + 1}`}
                        </span>
                      </div>
                    </div>

                    {/* Full Title (H3) */}
                    <h3 
                      id={`${baseId}-outcome-heading-${idx}`}
                      className="text-xl sm:text-[22px] lg:text-card-title font-bold text-brand-textPrimary tracking-tight mb-2.5 leading-[1.25] sm:leading-[1.25] lg:leading-[1.25]"
                    >
                      {col.title}
                    </h3>

                    {/* Complete Description (Always readable) */}
                    <p className="text-body-sm text-brand-textSecondary font-normal leading-relaxed mb-4">
                      {col.desc}
                    </p>

                    {/* Topics Pills */}
                    {Array.isArray(col.topics) && (
                      <div className="flex flex-wrap gap-1.5 pt-3 mb-4 border-t border-brand-border/50">
                        {col.topics.map((topic, tIdx) => (
                          <span 
                            key={tIdx}
                            className="inline-flex items-center text-technical font-mono font-medium px-2 py-0.5 rounded bg-brand-surface border border-brand-border text-brand-textSecondary"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Noninteractive Status / Action Indication */}
                    <div className="pt-2">
                      <span
                        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-technical font-mono font-bold uppercase transition-colors ${
                          isSelected
                            ? `${accent.bg} ${accent.text} border ${accent.lightBorder}`
                            : "bg-brand-surface border border-brand-border text-brand-textSecondary group-hover:text-brand-textPrimary group-hover:border-brand-primary/40"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
                        <span>{isSelected ? (labels.selectedStatus || defaultLabels.selectedStatus) : (labels.inspectButton || defaultLabels.inspectButton)}</span>
                        <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* ----------------------------------------------------------------------- */}
          {/* RIGHT COLUMN (7 COLS): Unified Engineering Impact Canvas Visual         */}
          {/* ----------------------------------------------------------------------- */}
          <div className="lg:col-span-7 sticky top-28">
            <figure 
              className="rounded-3xl bg-brand-cardElevated border border-brand-border shadow-lg p-6 xl:p-8 backdrop-blur-sm relative overflow-hidden"
              aria-label={`${activeColumn.title} - ${labels.canvasLabel || defaultLabels.canvasLabel}`}
            >
              <figcaption className="sr-only">
                {activeColumn.title}: {activeColumn.desc}
              </figcaption>

              {/* Canvas HUD Header with Static Status Indicator */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-6 border-b border-brand-border/70 text-technical font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span className="font-bold text-brand-textPrimary uppercase tracking-wider">
                    {labels.canvasLabel || defaultLabels.canvasLabel}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-technical font-mono text-brand-textSecondary uppercase">
                    {labels.activeFocus || defaultLabels.activeFocus}:
                  </span>
                  <span className="px-2 py-0.5 rounded font-bold uppercase tracking-wider bg-brand-surface border border-brand-border text-brand-primary">
                    {activeColumn.num} · {activeColumn.category}
                  </span>
                </div>
              </div>

              {/* Dynamic Engineering Impact Visualizer */}
              <div className="min-h-[380px] flex flex-col justify-center relative">
                <AnimatePresence mode="wait">
                  {/* ============================================================== */}
                  {/* CANVAS STATE 01: WORKFLOW EFFICIENCY                           */}
                  {/* Repeated Manual Tasks → Structured Routine → Engineering Review */}
                  {/* ============================================================== */}
                  {selectedIdx === 0 && (
                    <motion.div
                      key="state-0"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.35fr)_16px_minmax(0,1fr)_16px_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.25fr)_22px_minmax(0,1fr)_22px_minmax(0,1fr)] gap-3 md:gap-1.5 xl:gap-3 items-center">
                        
                        {/* Step 1: Repeated Manual Operations */}
                        <div className="min-w-0 space-y-2 font-mono text-technical">
                          <span className="block text-caption font-bold text-brand-textSecondary uppercase tracking-wider mb-2">
                            {c1.manualHeading || dc1.manualHeading}
                          </span>
                          {(c1.items || dc1.items || []).map((item, i) => (
                            <motion.div
                              key={i}
                              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.3, delay: shouldReduceMotion ? 0 : i * 0.1 }}
                              className="bg-brand-surface p-2.5 lg:px-2 lg:py-2 xl:p-2.5 rounded-xl border border-brand-border/70 flex items-center justify-between gap-1.5 min-w-0"
                            >
                              <span className="text-brand-textSecondary text-technical font-medium leading-tight break-words hyphens-auto min-w-0">
                                {item.name}
                              </span>
                              <span className="text-caption font-mono text-brand-textSecondary/60 shrink-0 ml-1 xl:ml-2">
                                #{item.code || `0${i + 1}`}
                              </span>
                            </motion.div>
                          ))}
                        </div>

                        {/* Connector Arrow 1 */}
                        <div className="hidden md:flex items-center justify-center" aria-hidden="true">
                          <svg className="w-6 h-5 overflow-visible" viewBox="0 0 32 24" fill="none">
                            <motion.path
                              d="M 2 12 L 22 12"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeDasharray="3 3"
                              className="text-brand-primary/70"
                              initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
                            />
                            <polygon points="20,8 28,12 20,16" fill="currentColor" className="text-brand-primary" />
                          </svg>
                        </div>

                        {/* Step 2: Structured Routine / Automation Layer */}
                        <div className="min-w-0 bg-brand-primary/10 dark:bg-brand-primary/15 p-3 lg:p-2.5 xl:p-4 rounded-2xl border border-brand-primary/30 text-center font-mono">
                          <div className="w-10 h-10 rounded-xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center mx-auto mb-2 text-brand-primary">
                            <Cpu className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="block text-technical font-bold text-brand-primary uppercase tracking-wider mb-1 break-words hyphens-auto">
                            {c1.routineBadge || dc1.routineBadge}
                          </span>
                          <span className="text-caption font-bold text-brand-textPrimary block mb-1 break-words hyphens-auto">
                            {c1.routineTitle || dc1.routineTitle}
                          </span>
                          <span className="text-technical text-brand-textSecondary block leading-snug break-words hyphens-auto">
                            {c1.routineDesc || dc1.routineDesc}
                          </span>
                        </div>

                        {/* Connector Arrow 2 */}
                        <div className="hidden md:flex items-center justify-center" aria-hidden="true">
                          <svg className="w-6 h-5 overflow-visible" viewBox="0 0 32 24" fill="none">
                            <motion.path
                              d="M 2 12 L 22 12"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeDasharray="3 3"
                              className="text-emerald-500/70"
                              initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: shouldReduceMotion ? 0 : 0.4, delay: 0.15 }}
                            />
                            <polygon points="20,8 28,12 20,16" fill="currentColor" className="text-emerald-500" />
                          </svg>
                        </div>

                        {/* Step 3: Human Engineering Review Gate */}
                        <div className="min-w-0 bg-emerald-500/10 dark:bg-emerald-950/30 p-3 lg:p-2.5 xl:p-4 rounded-2xl border border-emerald-500/35 text-center font-mono">
                          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center mx-auto mb-2 text-emerald-600 dark:text-emerald-400">
                            <Eye className="w-5 h-5" aria-hidden="true" />
                          </div>
                          <span className="block text-technical font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-1 break-words hyphens-auto">
                            {c1.gateBadge || dc1.gateBadge}
                          </span>
                          <span className="text-caption font-bold text-brand-textPrimary block mb-1 break-words hyphens-auto">
                            {c1.gateTitle || dc1.gateTitle}
                          </span>
                          <span className="text-technical text-brand-textSecondary block leading-snug break-words hyphens-auto">
                            {c1.gateDesc || dc1.gateDesc}
                          </span>
                        </div>

                      </div>

                      {/* Technical Footnote Banner */}
                      <div className="p-3 rounded-xl bg-brand-surface/60 border border-brand-border/60 flex items-center justify-between text-technical font-mono text-brand-textSecondary">
                        <span>{c1.footerLeft || dc1.footerLeft}</span>
                        <span className="text-brand-primary font-bold">{c1.footerRight || dc1.footerRight}</span>
                      </div>
                    </motion.div>
                  )}

                  {/* ============================================================== */}
                  {/* CANVAS STATE 02: INFORMATION QUALITY                           */}
                  {/* Model Information → Defined Rules → Reviewable Exceptions       */}
                  {/* ============================================================== */}
                  {selectedIdx === 1 && (
                    <motion.div
                      key="state-1"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-12 gap-4 items-center font-mono">
                        
                        {/* Information Rules Matrix (Neutral markers, no fake checkmarks) */}
                        <div className="col-span-6 space-y-2.5">
                          <span className="block text-caption font-bold text-brand-textSecondary uppercase tracking-wider mb-2">
                            {c2.rulesHeading || dc2.rulesHeading}
                          </span>
                          {(c2.rules || dc2.rules || []).map((item, i) => (
                            <motion.div
                              key={i}
                              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.25, delay: shouldReduceMotion ? 0 : i * 0.08 }}
                              className="bg-brand-surface p-3 rounded-xl border border-brand-border/70 flex items-center justify-between text-technical"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" aria-hidden="true" />
                                <span className="text-brand-textPrimary font-semibold leading-tight">{item.rule}</span>
                              </div>
                              <span className="px-2 py-0.5 rounded bg-brand-card border border-brand-border text-sky-600 dark:text-sky-400 font-bold uppercase text-technical ml-2 shrink-0">
                                {item.tag}
                              </span>
                            </motion.div>
                          ))}
                        </div>

                        {/* Coordinated Review Ledger */}
                        <div className="col-span-6 bg-sky-500/10 dark:bg-sky-950/30 p-5 rounded-2xl border border-sky-500/35 space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-sky-500/30 text-technical">
                            <span className="font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider">
                              {c2.reportHeading || dc2.reportHeading}
                            </span>
                            <span className="text-brand-textSecondary text-technical">
                              {c2.reportStatus || dc2.reportStatus}
                            </span>
                          </div>
                          
                          <div className="space-y-2 text-technical">
                            {(c2.exceptions || dc2.exceptions || []).map((exc, eIdx) => (
                              <div key={eIdx} className="p-2.5 rounded-lg bg-brand-card/90 border border-brand-border flex items-center justify-between">
                                <span className="text-brand-textPrimary font-medium leading-tight">{exc.name}</span>
                                <span className="px-2 py-0.5 rounded bg-brand-surface font-mono font-bold text-brand-textSecondary text-technical shrink-0 ml-2">
                                  {exc.tag}
                                </span>
                              </div>
                            ))}
                          </div>

                          <p className="text-technical text-brand-textSecondary pt-1 leading-relaxed">
                            {c2.reportNote || dc2.reportNote}
                          </p>
                        </div>

                      </div>

                      {/* Technical Footnote Banner */}
                      <div className="p-3 rounded-xl bg-brand-surface/60 border border-brand-border/60 flex items-center justify-between text-technical font-mono text-brand-textSecondary">
                        <span>{c2.footerLeft || dc2.footerLeft}</span>
                        <span className="text-sky-600 dark:text-sky-400 font-bold">{c2.footerRight || dc2.footerRight}</span>
                      </div>
                    </motion.div>
                  )}

                  {/* ============================================================== */}
                  {/* CANVAS STATE 03: WORKFLOW INTEGRATION                          */}
                  {/* Revit / IFC / Multidisciplinary Coordination → Connected Flow   */}
                  {/* ============================================================== */}
                  {selectedIdx === 2 && (
                    <motion.div
                      key="state-2"
                      initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: shouldReduceMotion ? 0 : 0.3 }}
                      className="space-y-6"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_22px_minmax(0,1.25fr)] gap-3 items-center font-mono">
                        
                        {/* Source Software Platforms */}
                        <div className="min-w-0 space-y-2.5 text-technical">
                          <span className="block text-caption font-bold text-brand-textSecondary uppercase tracking-wider mb-2">
                            {c3.envHeading || dc3.envHeading}
                          </span>
                          
                          <div className="bg-brand-surface p-3 rounded-xl border border-brand-border/70 flex items-center gap-3 min-w-0">
                            <span className="px-2 py-1 rounded bg-indigo-500/10 border border-indigo-500/30 text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                              RVT
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="text-brand-textPrimary font-bold block leading-tight break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envRvt || dc3.envRvt}</span>
                              <span className="text-brand-textSecondary text-technical leading-tight block break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envRvtSub || dc3.envRvtSub}</span>
                            </div>
                          </div>

                          <div className="bg-brand-surface p-3 rounded-xl border border-brand-border/70 flex items-center gap-3 min-w-0">
                            <span className="px-2 py-1 rounded bg-teal-500/10 border border-teal-500/30 text-teal-600 dark:text-teal-400 font-bold shrink-0">
                              IFC
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="text-brand-textPrimary font-bold block leading-tight break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envIfc || dc3.envIfc}</span>
                              <span className="text-brand-textSecondary text-technical leading-tight block break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envIfcSub || dc3.envIfcSub}</span>
                            </div>
                          </div>

                          <div className="bg-brand-surface p-3 rounded-xl border border-brand-border/70 flex items-center gap-3 min-w-0">
                            <span className="px-2 py-1 rounded bg-sky-500/10 border border-sky-500/30 text-sky-600 dark:text-sky-400 font-bold shrink-0">
                              BCF
                            </span>
                            <div className="min-w-0 flex-1">
                              <span className="text-brand-textPrimary font-bold block leading-tight break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envBcf || dc3.envBcf}</span>
                              <span className="text-brand-textSecondary text-technical leading-tight block break-words [overflow-wrap:anywhere] hyphens-auto">{c3.envBcfSub || dc3.envBcfSub}</span>
                            </div>
                          </div>
                        </div>

                        {/* Central Synchronization Hub */}
                        <div className="hidden md:flex items-center justify-center" aria-hidden="true">
                          <svg className="w-6 h-5 overflow-visible" viewBox="0 0 32 24" fill="none">
                            <motion.path
                              d="M 2 12 L 22 12"
                              stroke="currentColor"
                              strokeWidth="1.75"
                              strokeDasharray="3 3"
                              className="text-indigo-500/70"
                              initial={{ pathLength: shouldReduceMotion ? 1 : 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
                            />
                            <polygon points="20,8 28,12 20,16" fill="currentColor" className="text-indigo-500" />
                          </svg>
                        </div>

                        {/* Unified Integration Core */}
                        <div className="min-w-0 bg-indigo-500/10 dark:bg-indigo-950/30 p-5 rounded-2xl border border-indigo-500/35 space-y-3">
                          <div className="flex items-center justify-between pb-2 border-b border-indigo-500/30 text-technical">
                            <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                              {c3.coreHeading || dc3.coreHeading}
                            </span>
                            <span className="text-brand-textSecondary text-technical">
                              {c3.coreBadge || dc3.coreBadge}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-technical">
                            <div className="min-w-0 p-2 xl:p-2.5 rounded-lg bg-brand-card/90 border border-brand-border">
                              <span className="text-technical text-brand-textSecondary block uppercase mb-0.5 break-words [overflow-wrap:anywhere] hyphens-auto">{c3.disciplinesLabel || dc3.disciplinesLabel}</span>
                              <span className="font-bold text-brand-textPrimary block break-words [overflow-wrap:anywhere] hyphens-auto">{c3.disciplinesVal || dc3.disciplinesVal}</span>
                            </div>
                            <div className="min-w-0 p-2 xl:p-2.5 rounded-lg bg-brand-card/90 border border-brand-border">
                              <span className="text-technical text-brand-textSecondary block uppercase mb-0.5 break-words [overflow-wrap:anywhere] hyphens-auto">{c3.interfaceLabel || dc3.interfaceLabel}</span>
                              <span className="font-bold text-brand-textPrimary block break-words [overflow-wrap:anywhere] hyphens-auto">{c3.interfaceVal || dc3.interfaceVal}</span>
                            </div>
                          </div>

                          <p className="text-technical text-brand-textSecondary pt-1 leading-relaxed">
                            {c3.coreNote || dc3.coreNote}
                          </p>
                        </div>

                      </div>

                      {/* Technical Footnote Banner */}
                      <div className="p-3 rounded-xl bg-brand-surface/60 border border-brand-border/60 flex items-center justify-between text-technical font-mono text-brand-textSecondary">
                        <span>{c3.footerLeft || dc3.footerLeft}</span>
                        <span className="text-indigo-600 dark:text-indigo-400 font-bold">{c3.footerRight || dc3.footerRight}</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Bottom Canvas Interactive Hint */}
              <div className="pt-4 mt-6 border-t border-brand-border/60 flex items-center justify-between text-technical font-mono text-brand-textSecondary">
                <span>{labels.interactiveNote || defaultLabels.interactiveNote}</span>
                <span className="text-brand-textSecondary/60 hidden sm:inline-block">pyBIM</span>
              </div>

            </figure>
          </div>

        </div>

        {/* ========================================================================= */}
        {/* MOBILE / TABLET (< lg): Clean Sequential Module Presentation              */}
        {/* ========================================================================= */}
        <div className="lg:hidden space-y-6">
          {columns.map((col, idx) => {
            const accent = getOutcomeAccent(idx);
            const mobileSummary = labels.mobileSummaries?.[idx] || defaultLabels.mobileSummaries?.[idx];

            return (
              <article
                key={col.id || idx}
                id={`${baseId}-outcome-mobile-${col.id || idx}`}
                className="p-6 rounded-2xl bg-brand-card border border-brand-border shadow-sm space-y-4"
              >
                {/* Header */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-8 h-8 rounded-xl ${accent.bg} border ${accent.lightBorder} flex items-center justify-center shrink-0`}>
                      {getOutcomeIcon(col.icon || col.id, "w-4 h-4")}
                    </div>
                    <span className={`text-technical font-mono font-bold uppercase tracking-wider ${accent.text}`}>
                      {col.category}
                    </span>
                  </div>

                  <span className="text-technical font-mono font-bold text-brand-textSecondary px-2 py-0.5 rounded bg-brand-surface border border-brand-border">
                    {col.num || `0${idx + 1}`}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-xl sm:text-[22px] lg:text-card-title font-bold text-brand-textPrimary tracking-tight leading-[1.25] sm:leading-[1.25] lg:leading-[1.25]">
                  {col.title}
                </h3>

                {/* Description */}
                <p className="text-body-sm text-brand-textSecondary leading-relaxed">
                  {col.desc}
                </p>

                {/* Localized Compact Schematic Summary for Mobile */}
                <div className="p-3.5 rounded-xl bg-brand-surface border border-brand-border font-mono text-technical space-y-2">
                  <span className="block font-bold text-brand-textSecondary uppercase tracking-wider leading-snug">
                    {mobileSummary}
                  </span>

                  {Array.isArray(col.topics) && (
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-brand-border/60">
                      {col.topics.map((topic, tIdx) => (
                        <span 
                          key={tIdx}
                          className="px-2 py-0.5 rounded bg-brand-card border border-brand-border text-brand-textSecondary text-technical"
                        >
                          {topic}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

      </div>
    </section>
  );
}
