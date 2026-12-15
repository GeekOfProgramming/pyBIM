"use client";

import { useState, useRef, useEffect } from "react";
import Link from "@/components/layout/LocalizedLink";
import { ArrowRight, CheckCircle2, AlertCircle, ShieldAlert, Cpu, Lock, Sparkles, Server } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useTheme } from "@/lib/ThemeContext";
import EngineeringBackdrop from "@/components/ui/engineering-backdrop";
import TurnstileWidget from "@/components/common/turnstile-widget";
import { parseApiResponse, resolvePublicFormApiError, resolvePublicFormCaughtError } from "@/lib/apiResponse";

export default function PriorityQueueSection() {
  const { t, language } = useLanguage();
  const { theme } = useTheme();
  const turnstileRef = useRef(null);
  const popupCloseBtnRef = useRef(null);
  const prevLanguageRef = useRef(language);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submissionId, setSubmissionId] = useState(() => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : ""));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (prevLanguageRef.current !== language) {
      prevLanguageRef.current = language;
      setSubmissionId(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "");
    }
  }, [language]);
  const [form, setForm] = useState({
    name: "",
    companyName: "",
    email: "",
    phone: "",
    architecture: "",
    teamScale: "",
    ecosystem: "",
    securityLevel: "",
    notes: "",
    privacyAccepted: false
  });
  const [privacyError, setPrivacyError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [popup, setPopup] = useState(null);

  function updateField(key, value) {
    setForm((prev) => {
      if (prev[key] !== value) {
        // Material payload change: cycle submissionId to avoid idempotency payload mismatch
        setSubmissionId(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "");
      }
      return { ...prev, [key]: value };
    });
    setFieldErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const errors = {};
    let firstInvalidId = null;
    const markInvalid = (key, elId, msg) => {
      errors[key] = msg;
      if (!firstInvalidId) firstInvalidId = elId;
    };

    if (!form.name.trim()) markInvalid("name", "queue-name", t("form_err.NAME_INVALID"));
    if (!form.companyName.trim()) markInvalid("companyName", "queue-company", t("form_err.COMPANY_INVALID"));
    const trimmedEmail = form.email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      markInvalid("email", "queue-email", t("form_err.INVALID_EMAIL_FORMAT"));
    }
    if (!form.architecture) markInvalid("architecture", "queue-architecture", t("form_err.ARCHITECTURE_INVALID"));
    if (!form.teamScale) markInvalid("teamScale", "queue-scale", t("form_err.TEAM_SCALE_INVALID"));
    if (!form.ecosystem) markInvalid("ecosystem", "queue-ecosystem", t("form_err.ECOSYSTEM_INVALID"));
    if (!form.securityLevel) markInvalid("securityLevel", "queue-security", t("form_err.SECURITY_LEVEL_INVALID"));

    const missingPrivacy = !form.privacyAccepted;
    if (missingPrivacy) {
      setPrivacyError(true);
      if (!firstInvalidId) firstInvalidId = "privacy-queue";
    } else {
      setPrivacyError(false);
    }

    setFieldErrors(errors);

    if (Object.keys(errors).length > 0 || missingPrivacy) {
      if (firstInvalidId && typeof document !== "undefined") {
        const el = document.getElementById(firstInvalidId);
        if (el && typeof el.focus === "function") el.focus();
      }
      return;
    }

    setLoading(true);

    try {
      const activeSubmissionId = submissionId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "");
      if (!submissionId) setSubmissionId(activeSubmissionId);

      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          locale: language,
          submissionId: activeSubmissionId,
          turnstileToken
        })
      });

      const parsed = await parseApiResponse(res, language);
      if (!parsed.ok) {
        setPopup({
          type: "error",
          message: resolvePublicFormApiError(parsed, t, "queue.form.error", language)
        });
        if (turnstileRef.current) turnstileRef.current.reset();
        return;
      }

      const data = parsed.data || {};
      setSuccessData(data.queueReference || "PYBIM-WAITLIST-CONFIRMED");
      setForm({
        name: "",
        companyName: "",
        email: "",
        phone: "",
        architecture: "",
        teamScale: "",
        ecosystem: "",
        securityLevel: "",
        notes: "",
        privacyAccepted: false
      });
      setPrivacyError(false);
      setTurnstileToken("");
      // Generate new submissionId for fresh future submissions
      setSubmissionId(typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : "");
      if (turnstileRef.current) turnstileRef.current.reset();
    } catch (err) {
      const userMessage = resolvePublicFormCaughtError(err, language, t, "queue.form.error");
      setPopup({ type: "error", message: userMessage });
      if (turnstileRef.current) turnstileRef.current.reset();
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="priority-queue" className="scroll-mt-24 bg-brand-surface py-24 border-b border-brand-border relative overflow-hidden">
      {/* Family B Background */}
      <EngineeringBackdrop variant="surface" />

      {/* Background Glows */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="mx-auto max-w-7xl px-6 lg:px-8 relative z-10">
        
        {/* Header & Cohort Status Banner */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-4 py-1.5 text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-6 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            {t("queue.badge")}
          </div>

          <h2 className="text-3xl sm:text-[34px] lg:text-section font-extrabold text-brand-textPrimary tracking-tight leading-[1.2] sm:leading-[1.2] lg:leading-[1.2] mb-6">
            {t("queue.title")}
          </h2>

          <p className="text-[17px] sm:text-lead text-brand-textSecondary leading-relaxed mb-8 max-w-3xl mx-auto">
            {t("queue.subtitle")}
          </p>

          {/* Dynamic Status Badges */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-mono">
            <div className="inline-flex items-center gap-2 bg-brand-card border border-brand-border px-4 py-2 rounded-xl shadow-sm">
              <span className="text-brand-textSecondary">{t("queue.status_label")}</span>
              <span className="font-bold text-emerald-600 dark:text-emerald-400">{t("queue.status_val")}</span>
            </div>
            <div className="inline-flex items-center gap-2 bg-brand-card border border-brand-border px-4 py-2 rounded-xl shadow-sm">
              <span className="text-brand-textSecondary">{t("queue.cohort_label")}</span>
              <span className="font-bold text-brand-primary">{t("queue.cohort_val")}</span>
            </div>
          </div>
        </div>

        {/* Main Form Container */}
        <div className="max-w-4xl mx-auto">
          <div className="rounded-[2.5rem] bg-brand-card border-2 border-emerald-500/30 dark:border-emerald-500/20 p-8 md:p-12 shadow-2xl shadow-emerald-500/5 relative">
            
            {successData ? (
              <div className="text-center py-12 animate-in fade-in duration-300">
                <div className="w-20 h-20 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <h3 className="text-xl sm:text-[22px] lg:text-card-title font-extrabold text-brand-textPrimary tracking-tight leading-[1.25] sm:leading-[1.25] lg:leading-[1.25] mb-3">
                  {t("queue.success.title")}
                </h3>

                <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl px-5 py-3 mb-6">
                  <span className="text-xs font-mono text-brand-textSecondary uppercase font-bold">
                    {t("queue.success.ticket_label")}
                  </span>
                  <span className="text-sm font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {successData}
                  </span>
                </div>

                <p className="text-body text-brand-textSecondary leading-relaxed max-w-xl mx-auto mb-8">
                  {t("queue.success.desc")}
                </p>

                <button
                  type="button"
                  onClick={() => setSuccessData(null)}
                  className="inline-flex items-center justify-center bg-brand-surface hover:bg-brand-card border border-brand-border text-brand-textPrimary px-8 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all"
                >
                  {t("queue.success.btn")}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-6">
                
                {/* Row 1: Name & Company */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="queue-name" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.name")} <span className="text-brand-primary">*</span>
                    </label>
                    <input
                      id="queue-name"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? "queue-name-error" : undefined}
                      placeholder={t("queue.form.name_ph")}
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      className={`w-full rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 text-body-sm text-brand-textPrimary placeholder:text-brand-textSecondary outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 ${fieldErrors.name ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                    />
                    {fieldErrors.name && (
                      <p id="queue-name-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="queue-company" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.company")} <span className="text-brand-primary">*</span>
                    </label>
                    <input
                      id="queue-company"
                      type="text"
                      required
                      aria-invalid={Boolean(fieldErrors.companyName)}
                      aria-describedby={fieldErrors.companyName ? "queue-company-error" : undefined}
                      placeholder={t("queue.form.company_ph")}
                      value={form.companyName}
                      onChange={(e) => updateField("companyName", e.target.value)}
                      className={`w-full rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 text-body-sm text-brand-textPrimary placeholder:text-brand-textSecondary outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 ${fieldErrors.companyName ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                    />
                    {fieldErrors.companyName && (
                      <p id="queue-company-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.companyName}
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 2: Corporate Email & Phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="queue-email" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.email")} <span className="text-brand-primary">*</span>
                    </label>
                    <input
                      id="queue-email"
                      type="email"
                      required
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? "queue-email-help queue-email-error" : "queue-email-help"}
                      placeholder={t("queue.form.email_ph")}
                      value={form.email}
                      onChange={(e) => updateField("email", e.target.value)}
                      className={`w-full rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 text-body-sm text-brand-textPrimary placeholder:text-brand-textSecondary outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 ${fieldErrors.email ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                    />
                    <p id="queue-email-help" className="text-caption text-brand-textSecondary pl-1">
                      {t("queue.form.email_help")}
                    </p>
                    {fieldErrors.email && (
                      <p id="queue-email-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="queue-phone" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.phone")}
                    </label>
                    <input
                      id="queue-phone"
                      type="tel"
                      placeholder={t("queue.form.phone_ph")}
                      value={form.phone}
                      onChange={(e) => updateField("phone", e.target.value)}
                      className="w-full rounded-2xl border border-brand-border dark:border-slate-700 bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 text-body-sm text-brand-textPrimary placeholder:text-brand-textSecondary outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800"
                    />
                  </div>
                </div>

                {/* Row 3: Target Architecture & Firm Scale */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="queue-architecture" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.architecture")} <span className="text-brand-primary">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="queue-architecture"
                        required
                        aria-invalid={Boolean(fieldErrors.architecture)}
                        aria-describedby={fieldErrors.architecture ? "queue-architecture-error" : undefined}
                        value={form.architecture}
                        onChange={(e) => updateField("architecture", e.target.value)}
                        className={`w-full appearance-none rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 pr-10 text-body-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 ${form.architecture ? "text-brand-textPrimary" : "text-brand-textSecondary"} ${fieldErrors.architecture ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                      >
                        <option value="" disabled hidden>{t("queue.form.architecture_ph")}</option>
                        <option value="pyBIM Cloud Connect (Autodesk Revit Ribbon Add-in)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.arch_opt1")}</option>
                        <option value="Sovereign Enterprise Edge AI (Air-Gapped Hardware Appliance)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.arch_opt2")}</option>
                        <option value="Hybrid Deployment (Revit Cloud API + On-Premise Execution Node)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.arch_opt3")}</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-brand-textSecondary" aria-hidden="true">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                    {fieldErrors.architecture && (
                      <p id="queue-architecture-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.architecture}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="queue-scale" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.scale")} <span className="text-brand-primary">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="queue-scale"
                        required
                        aria-invalid={Boolean(fieldErrors.teamScale)}
                        aria-describedby={fieldErrors.teamScale ? "queue-scale-error" : undefined}
                        value={form.teamScale}
                        onChange={(e) => updateField("teamScale", e.target.value)}
                        className={`w-full appearance-none rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 pr-10 text-body-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 ${form.teamScale ? "text-brand-textPrimary" : "text-brand-textSecondary"} ${fieldErrors.teamScale ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                      >
                        <option value="" disabled hidden>{t("queue.form.scale_ph")}</option>
                        <option value="1 – 10 BIM Modelers / Engineers" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.scale_opt1")}</option>
                        <option value="11 – 50 BIM Modelers / Engineers" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.scale_opt2")}</option>
                        <option value="51 – 250 Enterprise Scale" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.scale_opt3")}</option>
                        <option value="250+ Tier-1 Multi-Office Firm" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.scale_opt4")}</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-brand-textSecondary" aria-hidden="true">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                    {fieldErrors.teamScale && (
                      <p id="queue-scale-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.teamScale}
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 4: Primary Ecosystem & Security Level */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label htmlFor="queue-ecosystem" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.ecosystem")} <span className="text-brand-primary">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="queue-ecosystem"
                        required
                        aria-invalid={Boolean(fieldErrors.ecosystem)}
                        aria-describedby={fieldErrors.ecosystem ? "queue-ecosystem-error" : undefined}
                        value={form.ecosystem}
                        onChange={(e) => updateField("ecosystem", e.target.value)}
                        className={`w-full appearance-none rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 pr-10 text-body-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 ${form.ecosystem ? "text-brand-textPrimary" : "text-brand-textSecondary"} ${fieldErrors.ecosystem ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                      >
                        <option value="" disabled hidden>{t("queue.form.ecosystem_ph")}</option>
                        <option value="Autodesk Revit (v2023 - 2026)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.eco_opt1")}</option>
                        <option value="Autodesk Revit + Navisworks Manage" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.eco_opt2")}</option>
                        <option value="OpenBIM / IFC / Solibri Model Checker" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.eco_opt3")}</option>
                        <option value="Custom C# / Python Dynamo Add-in Environment" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.eco_opt4")}</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-brand-textSecondary" aria-hidden="true">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                    {fieldErrors.ecosystem && (
                      <p id="queue-ecosystem-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.ecosystem}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="queue-security" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                      {t("queue.form.security")} <span className="text-brand-primary">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="queue-security"
                        required
                        aria-invalid={Boolean(fieldErrors.securityLevel)}
                        aria-describedby={fieldErrors.securityLevel ? "queue-security-error" : undefined}
                        value={form.securityLevel}
                        onChange={(e) => updateField("securityLevel", e.target.value)}
                        className={`w-full appearance-none rounded-2xl border bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 pr-10 text-body-sm outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 ${form.securityLevel ? "text-brand-textPrimary" : "text-brand-textSecondary"} ${fieldErrors.securityLevel ? "border-rose-500 dark:border-rose-400" : "border-brand-border dark:border-slate-700"}`}
                      >
                        <option value="" disabled hidden>{t("queue.form.security_ph")}</option>
                        <option value="Standard Corporate NDA (Commercial Projects)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.sec_opt1")}</option>
                        <option value="Strict ISO 19650 / National Public Tender Mandate (UNI 11337 / DIN)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.sec_opt2")}</option>
                        <option value="100% Air-Gapped / Zero External Cloud (High-Sensitivity Enterprise)" className="text-brand-textPrimary bg-brand-surface dark:bg-slate-900">{t("queue.form.sec_opt3")}</option>
                      </select>
                      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-brand-textSecondary" aria-hidden="true">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                    {fieldErrors.securityLevel && (
                      <p id="queue-security-error" role="alert" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-1">
                        {fieldErrors.securityLevel}
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 5: Notes & Specific Bottlenecks */}
                <div className="space-y-2">
                  <label htmlFor="queue-notes" className="text-caption font-bold text-brand-textPrimary tracking-wide">
                    {t("queue.form.notes")}
                  </label>
                  <textarea
                    id="queue-notes"
                    rows={3}
                    placeholder={t("queue.form.notes_ph")}
                    value={form.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    className="w-full rounded-2xl border border-brand-border dark:border-slate-700 bg-brand-surface dark:bg-slate-800/90 px-4 py-3.5 text-body-sm text-brand-textPrimary placeholder:text-brand-textSecondary outline-none transition focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 focus:bg-white dark:focus:bg-slate-800 resize-y"
                  />
                </div>

                {/* Row 6: Privacy Policy */}
                <div className="flex flex-col gap-1 pt-2">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="privacy-queue"
                      checked={form.privacyAccepted}
                      aria-invalid={privacyError}
                      aria-describedby={privacyError ? "privacy-queue-error" : undefined}
                      onChange={(e) => {
                        updateField("privacyAccepted", e.target.checked);
                        if (e.target.checked) setPrivacyError(false);
                      }}
                      required
                      className="mt-1 w-4 h-4 rounded border-brand-border dark:border-slate-700 bg-brand-surface dark:bg-slate-800 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <label htmlFor="privacy-queue" className="text-caption text-brand-textSecondary leading-relaxed cursor-pointer select-none">
                      {t("forms.accept.part1")}{" "}
                      <Link href="/privacy-policy" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                        {t("forms.accept.privacy")}
                      </Link>{" "}
                      {t("forms.accept.part2")}{" "}
                      <Link href="/terms-and-conditions" className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline">
                        {t("forms.accept.terms")}
                      </Link>{" "}
                      {t("forms.accept.part3")}
                    </label>
                  </div>
                  {privacyError && (
                    <p id="privacy-queue-error" role="alert" aria-live="polite" className="text-xs text-rose-600 dark:text-rose-400 font-medium pl-7">
                      {t("form_err.PRIVACY_REQUIRED") || "You must accept the Privacy Policy and Terms & Conditions to proceed."}
                    </p>
                  )}
                </div>

                {/* Row 6.5: Cloudflare Turnstile Verification */}
                  <div className="py-1">
                    <TurnstileWidget
                      ref={turnstileRef}
                      action="early-access"
                      language={language}
                      theme={theme === "dark" ? "dark" : "light"}
                      onVerify={(token) => setTurnstileToken(token)}
                      onExpire={() => setTurnstileToken("")}
                      onError={() => setTurnstileToken("")}
                    />
                  </div>

                  {/* Row 7: Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full relative flex items-center justify-center gap-3 rounded-2xl px-8 py-4 font-semibold text-body-sm text-white transition-all duration-300 disabled:opacity-60 bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/30 hover:-translate-y-0.5 hover:shadow-emerald-600/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
                  >
                    <span>
                      {loading ? t("queue.form.button_loading") : t("queue.form.button")}
                    </span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  
                  <p className="text-center text-caption text-brand-textSecondary mt-3 italic">
                    {t("queue.form.microcopy")}
                  </p>
                </div>
              </form>
            )}

            {/* Error Popup */}
            {popup && (
              <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200 text-left">
                <div className="fixed inset-0" onClick={() => setPopup(null)} aria-hidden="true" />
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="queue-popup-title"
                  aria-describedby="queue-popup-desc"
                  className="relative z-10 w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 p-8 shadow-2xl border border-brand-border dark:border-slate-800 text-center transform animate-in zoom-in-95 duration-200"
                >
                  <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400">
                    <AlertCircle className="h-8 w-8" aria-hidden="true" />
                  </div>
                  
                  <h3 id="queue-popup-title" className="mb-2 text-xl sm:text-[22px] lg:text-card-title font-bold text-brand-textPrimary tracking-tight leading-[1.25]">
                    {t("contact.form.error_title")}
                  </h3>
                  
                  <p id="queue-popup-desc" className="mb-8 text-body text-brand-textSecondary leading-relaxed text-center">
                    {popup.message}
                  </p>
                  
                  <button
                    ref={popupCloseBtnRef}
                    type="button"
                    onClick={() => setPopup(null)}
                    className="w-full rounded-2xl px-6 py-4 font-bold text-body-sm text-white shadow-md transition-all hover:-translate-y-0.5 bg-brand-primary hover:bg-brand-primaryHover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2"
                  >
                    {t("contact.form.got_it_btn")}
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </section>
  );
}
