"use client";

import { useEffect, useRef, useState, useImperativeHandle, forwardRef } from "react";
import { useLanguage } from "@/lib/LanguageContext";
import { useTheme } from "@/lib/ThemeContext";

const SUPPORTED_TURNSTILE_LANGS = new Set(["en", "it", "de"]);

function normalizeTurnstileLang(lang) {
  if (typeof lang === "string") {
    const base = lang.trim().toLowerCase().slice(0, 2);
    if (SUPPORTED_TURNSTILE_LANGS.has(base)) return base;
  }
  return "en";
}

/**
 * Cloudflare Turnstile Client Component
 * Renders an accessible, managed Turnstile widget with automatic reset,
 * locale/theme propagation, and safe lifecycle cleanup.
 *
 * Production Safety:
 * - Production builds require NEXT_PUBLIC_TURNSTILE_SITE_KEY to be explicitly configured.
 * - Non-production environments fall back to Cloudflare's Always-Pass test key (1x000000000000000000AA).
 * - Component uses callback refs to ensure parent component rerenders do not reset or re-mount the Turnstile iframe.
 * - Safely coordinates single script tag injection across multiple instances on the same page (e.g. Contact + Early Access).
 */
const TurnstileWidget = forwardRef(function TurnstileWidget(
  {
    onVerify,
    onError,
    onExpire,
    theme,
    language,
    action = "general",
    className = ""
  },
  ref
) {
  const { language: ctxLanguage } = useLanguage();
  const { theme: ctxTheme, mounted: themeMounted } = useTheme();
  const containerRef = useRef(null);
  const widgetIdRef = useRef(null);
  const hasRenderedOnceRef = useRef(false);
  const [siteKeyError, setSiteKeyError] = useState(false);

  const explicitTheme = theme === "light" || theme === "dark" ? theme : null;
  const resolvedTheme = explicitTheme || (ctxTheme === "dark" ? "dark" : "light");
  const resolvedLanguage = normalizeTurnstileLang(language || ctxLanguage);
  const isReady = Boolean(explicitTheme || themeMounted);

  // Keep latest callbacks in refs so changing function identity doesn't re-render or reset Turnstile
  const onVerifyRef = useRef(onVerify);
  onVerifyRef.current = onVerify;

  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  const onExpireRef = useRef(onExpire);
  onExpireRef.current = onExpire;

  // Resolve sitekey: in production, require real sitekey; in dev/test, fallback to Always-Pass
  const isProduction = process.env.NODE_ENV === "production";
  const configuredKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const siteKey = configuredKey || (isProduction ? "" : "1x00000000000000000000AA");

  // Expose reset method to parent component via ref
  useImperativeHandle(ref, () => ({
    reset: () => {
      if (typeof window !== "undefined" && window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.reset(widgetIdRef.current);
        } catch {
          // ignore reset error
        }
      }
    }
  }));

  useEffect(() => {
    if (!siteKey) {
      if (isProduction) {
        console.error("[SECURITY ALERT] NEXT_PUBLIC_TURNSTILE_SITE_KEY is missing in production.");
        setSiteKeyError(true);
      }
      return;
    }

    if (!isReady) {
      return;
    }

    // Invalidate any prior token when theme/language/action triggers widget recreation
    if (hasRenderedOnceRef.current && onExpireRef.current) {
      onExpireRef.current();
    }

    const SCRIPT_ID = "cloudflare-turnstile-script";
    let isActive = true;

    const renderWidget = () => {
      if (!isActive || typeof window === "undefined" || !window.turnstile || !containerRef.current || widgetIdRef.current) {
        return;
      }
      try {
        containerRef.current.innerHTML = "";
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          theme: resolvedTheme,
          language: resolvedLanguage,
          action,
          callback: (token) => {
            if (isActive && onVerifyRef.current) onVerifyRef.current(token);
          },
          "error-callback": (err) => {
            if (isActive && onErrorRef.current) onErrorRef.current(err);
          },
          "expired-callback": () => {
            if (isActive && onExpireRef.current) onExpireRef.current();
          }
        });
        hasRenderedOnceRef.current = true;
      } catch (e) {
        console.warn("Turnstile render exception:", e);
      }
    };

    if (typeof window !== "undefined") {
      if (window.turnstile) {
        renderWidget();
      } else {
        let script = document.getElementById(SCRIPT_ID);
        if (!script) {
          script = document.createElement("script");
          script.id = SCRIPT_ID;
          script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
          script.async = true;
          script.defer = true;
          document.head.appendChild(script);
        }

        script.addEventListener("load", renderWidget);
      }
    }

    return () => {
      isActive = false;
      const script = typeof document !== "undefined" ? document.getElementById(SCRIPT_ID) : null;
      if (script) {
        script.removeEventListener("load", renderWidget);
      }
      if (typeof window !== "undefined" && widgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // ignore cleanup errors
        }
        widgetIdRef.current = null;
      }
    };
  }, [siteKey, resolvedTheme, resolvedLanguage, action, isProduction, isReady]);

  if (siteKeyError) {
    return (
      <div role="alert" className="p-3 my-2 text-xs rounded-xl bg-red-500/10 border border-red-500/30 text-rose-600 dark:text-rose-400">
        Bot verification service is temporarily unavailable.
      </div>
    );
  }

  return (
    <div
      className={`turnstile-container my-3 min-h-[65px] flex justify-start items-center ${className}`}
      data-turnstile-lang={resolvedLanguage}
      data-turnstile-theme={resolvedTheme}
      data-turnstile-action={action}
      data-turnstile-ready={isReady ? "true" : "false"}
    >
      <div ref={containerRef} />
    </div>
  );
});

export default TurnstileWidget;
