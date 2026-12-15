"use client";

import { useState, useEffect, useCallback, useId, useRef } from "react";
import { ShieldCheck, Lock, BarChart3, X, SlidersHorizontal } from "lucide-react";
import Link from "@/components/layout/LocalizedLink";
import { useLanguage } from "@/lib/LanguageContext";

export default function CookieConsent() {
  const [isBannerVisible, setIsBannerVisible] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const { t } = useLanguage();
  const titleId = useId();
  const triggerRef = useRef(null);
  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);
  const wasModalOpenRef = useRef(false);

  // Read current saved preferences
  const getStoredConsent = useCallback(() => {
    try {
      if (typeof window === "undefined") return null;
      const raw = localStorage.getItem("cookie_consent");
      if (!raw || typeof raw !== "string") return null;
      if (raw === "all") return { analytics: true };
      if (raw === "rejected") return { analytics: false };
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed) && typeof parsed.analytics === "boolean") {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const openPreferencesModal = useCallback(() => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }
    const current = getStoredConsent();
    setAnalyticsEnabled(current?.analytics === true);
    setIsModalOpen(true);
  }, [getStoredConsent]);

  useEffect(() => {
    const existing = getStoredConsent();
    if (!existing) {
      // First visit or unconfigured: banner is displayed, analytics disabled
      setIsBannerVisible(true);
      setAnalyticsEnabled(false);
    } else {
      setAnalyticsEnabled(existing.analytics === true);
    }

    window.addEventListener("open_cookie_preferences", openPreferencesModal);
    return () => {
      window.removeEventListener("open_cookie_preferences", openPreferencesModal);
    };
  }, [getStoredConsent, openPreferencesModal]);

  // Lifecycle-based focus entry and restoration
  useEffect(() => {
    if (isModalOpen) {
      closeBtnRef.current?.focus();
    } else if (wasModalOpenRef.current) {
      if (triggerRef.current && triggerRef.current.isConnected) {
        triggerRef.current.focus();
      }
      triggerRef.current = null;
    }
    wasModalOpenRef.current = isModalOpen;
  }, [isModalOpen]);

  // Handle ESC key and Tab/Shift+Tab focus containment when modal is open
  useEffect(() => {
    if (!isModalOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsModalOpen(false);
        return;
      }
      if (e.key === "Tab" && modalRef.current) {
        const focusable = Array.from(
          modalRef.current.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null || el.getClientRects().length > 0);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !modalRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalOpen]);

  const savePreferences = (analyticsAllowed) => {
    try {
      const consentPayload = {
        version: 1,
        necessary: true,
        analytics: Boolean(analyticsAllowed),
        timestamp: Date.now(),
      };
      localStorage.setItem("cookie_consent", JSON.stringify(consentPayload));
      setAnalyticsEnabled(Boolean(analyticsAllowed));
      setIsBannerVisible(false);
      setIsModalOpen(false);

      window.dispatchEvent(
        new CustomEvent("cookie_consent_updated", {
          detail: { analytics: Boolean(analyticsAllowed) },
        })
      );
    } catch {
      setIsBannerVisible(false);
      setIsModalOpen(false);
    }
  };

  const handleAcceptAll = () => savePreferences(true);
  const handleRejectOptional = () => savePreferences(false);
  const handleSaveModal = () => savePreferences(analyticsEnabled);

  return (
    <>
      {/* ================= COMPACT FIRST-LAYER BANNER ================= */}
      {isBannerVisible && (
        <aside
          role="region"
          aria-label="Cookie consent"
          className="fixed bottom-0 sm:bottom-4 inset-x-0 sm:max-w-4xl sm:mx-auto z-[60] p-2.5 sm:p-0 pointer-events-auto"
        >
          <div className="rounded-2xl sm:rounded-3xl border border-brand-border bg-brand-surface shadow-2xl backdrop-blur-xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors">
            {/* Informational Copy */}
            <div className="flex items-start gap-3.5 min-w-0">
              <div className="hidden sm:flex shrink-0 bg-brand-primary/10 p-2.5 rounded-xl text-brand-primary border border-brand-primary/20 mt-0.5">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 text-left">
                <h2 className="text-xs sm:text-sm font-bold text-brand-textPrimary mb-1 tracking-tight">
                  {t("cookie.banner.title")}
                </h2>
                <p className="text-[11px] sm:text-xs text-brand-textSecondary leading-relaxed">
                  {t("cookie.banner.desc_prefix")}{" "}
                  <Link
                    href="/privacy-policy"
                    className="text-brand-primary font-semibold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
                  >
                    {t("cookie.banner.privacy_policy")}
                  </Link>{" "}
                  {t("cookie.banner.and")}{" "}
                  <Link
                    href="/cookie-policy"
                    className="text-brand-primary font-semibold hover:underline rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
                  >
                    {t("cookie.banner.cookie_policy")}
                  </Link>
                  .
                </p>
              </div>
            </div>

            {/* Three Real Functional Actions */}
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full md:w-auto shrink-0 justify-end">
              <button
                type="button"
                onClick={handleRejectOptional}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary font-bold text-xs transition-all motion-reduce:transition-none text-center cursor-pointer shadow-xs min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
              >
                {t("cookie.banner.btn_reject_optional")}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary font-bold text-xs transition-all motion-reduce:transition-none text-center cursor-pointer shadow-xs min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
              >
                {t("cookie.banner.btn_accept_all")}
              </button>
              <button
                type="button"
                onClick={openPreferencesModal}
                className="w-full sm:w-auto px-3.5 py-2 rounded-xl border border-brand-border bg-brand-base hover:bg-brand-surface text-brand-textPrimary font-semibold text-xs transition-colors motion-reduce:transition-none text-center cursor-pointer min-h-[38px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface"
              >
                {t("cookie.banner.btn_customize")}
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* ================= FUNCTIONAL PREFERENCES MODAL ================= */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200 motion-reduce:animate-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div ref={modalRef} className="relative w-full max-w-lg rounded-2xl sm:rounded-3xl bg-brand-card border border-brand-border shadow-2xl p-5 sm:p-7 text-left my-auto max-h-[92vh] overflow-y-auto">
            {/* Close Button */}
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 sm:top-5 sm:right-5 p-2 rounded-xl text-brand-textSecondary hover:text-brand-textPrimary hover:bg-brand-surface border border-transparent hover:border-brand-border transition-colors motion-reduce:transition-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card"
              aria-label={t("cookie.modal.btn_cancel")}
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Header */}
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-brand-primary/10 border border-brand-primary/20 text-brand-primary">
                <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
              </div>
              <h2 id={titleId} className="text-xl sm:text-2xl font-bold text-brand-textPrimary tracking-tight">
                {t("cookie.modal.title")}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-brand-textSecondary leading-relaxed mb-6">
              {t("cookie.modal.desc")}
            </p>

            {/* Preference Categories */}
            <div className="space-y-4 mb-6">
              {/* Category 1: Strictly Necessary */}
              <div className="rounded-xl sm:rounded-2xl border border-brand-border bg-brand-surface/60 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-brand-success shrink-0" aria-hidden="true" />
                    <span className="text-sm font-bold text-brand-textPrimary">
                      {t("cookie.category.necessary.title")}
                    </span>
                  </div>
                  <span className="text-technical font-mono font-semibold uppercase px-2 py-0.5 rounded bg-brand-success/10 text-brand-success border border-brand-success/20">
                    {t("cookie.category.necessary.badge")}
                  </span>
                </div>
                <p className="text-xs text-brand-textSecondary leading-relaxed">
                  {t("cookie.category.necessary.desc")}
                </p>
              </div>

              {/* Category 2: Optional Analytics */}
              <div className="rounded-xl sm:rounded-2xl border border-brand-border bg-brand-surface/60 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-brand-primary shrink-0" aria-hidden="true" />
                    <span className="text-sm font-bold text-brand-textPrimary">
                      {t("cookie.category.analytics.title")}
                    </span>
                  </div>
                  {/* Accessible Toggle Button */}
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsEnabled}
                    aria-label={t("cookie.category.analytics.title")}
                    onClick={() => setAnalyticsEnabled(!analyticsEnabled)}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-surface ${
                      analyticsEnabled ? "bg-brand-actionPrimary" : "bg-slate-500"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-brand-actionOnPrimary shadow-xs ring-0 transition duration-200 ease-in-out motion-reduce:transition-none ${
                        analyticsEnabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
                <p className="text-xs text-brand-textSecondary leading-relaxed">
                  {t("cookie.category.analytics.desc")}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-4 border-t border-brand-border">
              <button
                type="button"
                onClick={handleSaveModal}
                className="flex-1 px-4 py-2.5 rounded-xl bg-brand-actionPrimary hover:bg-brand-actionPrimaryHover text-brand-actionOnPrimary font-semibold text-xs sm:text-sm transition-all motion-reduce:transition-none cursor-pointer shadow-xs text-center min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card"
              >
                {t("cookie.modal.btn_save")}
              </button>
              <button
                type="button"
                onClick={handleAcceptAll}
                className="flex-1 px-4 py-2.5 rounded-xl border border-brand-border bg-brand-surface hover:bg-brand-base text-brand-textPrimary font-semibold text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer text-center min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card"
              >
                {t("cookie.modal.btn_accept_all")}
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-transparent hover:border-brand-border text-brand-textSecondary hover:text-brand-textPrimary font-medium text-xs sm:text-sm transition-colors motion-reduce:transition-none cursor-pointer text-center min-h-[40px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card"
              >
                {t("cookie.modal.btn_cancel")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
