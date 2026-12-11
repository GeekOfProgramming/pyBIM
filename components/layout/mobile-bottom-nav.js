"use client";

import { useState, useEffect, useRef } from "react";
import Link from "@/components/layout/LocalizedLink";
import { usePathname } from "next/navigation";
import { Home, Wrench, Briefcase, Menu, Info, Phone, GraduationCap, Users } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";

const mainNavItems = [
  { href: "/", tKey: "nav.home", icon: Home },
  { href: "/services", tKey: "nav.services", icon: Wrench },
];

const moreNavItems = [
  { href: "/about", tKey: "header.mega.who_we_are", icon: Info },
  { href: "/success-stories", tKey: "header.mega.success_stories", icon: Briefcase },
  { href: "/education", tKey: "header.nav.education", icon: GraduationCap },
  { href: "/careers", tKey: "header.mega.work_with_us", icon: Users },
  { href: "/contact", tKey: "header.mega.contact_us", icon: Phone },
];

export default function MobileBottomNav() {
  const [isOpen, setIsOpen] = useState(false);
  const { t, getLocalizedUrl } = useLanguage();
  const pathname = usePathname();
  const moreButtonRef = useRef(null);

  // Close the more menu when navigating
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Close the more menu on Escape and restore focus to the More trigger
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        moreButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Reset More drawer state when crossing into desktop layout (>= 1024px)
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(min-width: 1024px)");
    const handleBreakpointChange = (e) => {
      if (e.matches) {
        setIsOpen(false);
      }
    };
    mql.addEventListener("change", handleBreakpointChange);
    return () => mql.removeEventListener("change", handleBreakpointChange);
  }, []);

  const isExcluded = 
    pathname?.startsWith("/admin") ||
    pathname?.includes("/portal") ||
    pathname?.includes("/login");

  if (isExcluded) return null;

  const isItemActive = (href) => {
    if (!pathname) return false;
    const localized = getLocalizedUrl ? getLocalizedUrl(href) : href;
    if (href === "/") {
      return pathname === localized || pathname === "/";
    }
    return pathname === localized || pathname.startsWith(localized + "/");
  };

  const isMoreRouteActive = moreNavItems.some((item) => isItemActive(item.href));
  const moreButtonText = t("nav.more");

  return (
    <>
      {/* Main Bottom Tab Bar */}
      <nav
        aria-label={`${t("nav.home")} / ${t("nav.services")} / ${moreButtonText}`}
        className="fixed bottom-4 left-4 right-4 z-50 flex items-center justify-around rounded-3xl border border-brand-border bg-brand-card/95 px-2 py-2 backdrop-blur-xl lg:hidden shadow-lg dark:shadow-[0_10px_40px_rgba(0,0,0,0.5)]"
      >
        {mainNavItems.map((item) => {
          const isActive = isItemActive(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-0.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card ${
                isActive
                  ? "text-brand-primary dark:text-brand-primaryHover"
                  : "text-brand-textSecondary hover:text-brand-textPrimary"
              }`}
            >
              <div className={`flex h-7 w-7 items-center justify-center rounded-full transition-all motion-reduce:transition-none ${
                isActive ? "bg-brand-primary/15" : "bg-transparent"
              }`}>
                <Icon className={`h-4 w-4 ${isActive ? "scale-110 motion-reduce:scale-100" : ""}`} aria-hidden="true" />
              </div>
              <span className="text-[11px] font-medium tracking-normal">{t(item.tKey)}</span>
            </Link>
          );
        })}

        {/* More Menu Toggle Button */}
        <button
          ref={moreButtonRef}
          type="button"
          aria-expanded={isOpen}
          aria-controls="mobile-more-menu"
          aria-label={moreButtonText}
          onClick={() => setIsOpen(!isOpen)}
          className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl py-0.5 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card ${
            isMoreRouteActive
              ? "text-brand-primary dark:text-brand-primaryHover"
              : isOpen
                ? "text-brand-textPrimary"
                : "text-brand-textSecondary hover:text-brand-textPrimary"
          }`}
        >
          <div className={`flex h-7 w-7 items-center justify-center rounded-full transition-all motion-reduce:transition-none ${
            isMoreRouteActive
              ? "bg-brand-primary/15"
              : isOpen
                ? "bg-brand-surface"
                : "bg-transparent"
          }`}>
            <Menu className={`h-4 w-4 ${
              isMoreRouteActive
                ? "scale-110 motion-reduce:scale-100"
                : ""
            }`} aria-hidden="true" />
          </div>
          <span className="text-[11px] font-medium tracking-normal">{moreButtonText}</span>
        </button>
      </nav>

      {/* Slide-up "More" Menu Overlay */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/50 dark:bg-black/60 backdrop-blur-sm transition-opacity duration-300 motion-reduce:transition-none lg:hidden ${isOpen ? "opacity-100 visible" : "opacity-0 invisible"}`}
        onClick={() => setIsOpen(false)}
      />
      <div
        id="mobile-more-menu"
        role="region"
        aria-label={moreButtonText}
        aria-hidden={!isOpen}
        className={`fixed right-4 bottom-[85px] w-60 max-w-[calc(100vw-2rem)] z-50 rounded-3xl border border-brand-border bg-brand-card/95 p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 motion-reduce:transition-none origin-bottom-right lg:hidden flex flex-col ${isOpen ? "scale-100 opacity-100 visible" : "scale-90 opacity-0 invisible pointer-events-none"}`}
      >

        <div className="flex flex-col gap-3">
          {moreNavItems.map((item) => {
            const isActive = isItemActive(item.href);
            const Icon = item.icon;
            const label = item.tKey ? t(item.tKey) : item.label;
            return (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={isOpen ? 0 : -1}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-4 rounded-2xl p-4 transition-all motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-card ${
                  isActive
                    ? "bg-brand-primary/10 text-blue-700 dark:text-brand-primaryHover border border-brand-primary/20"
                    : "bg-brand-surface text-brand-textPrimary hover:bg-brand-surfaceHover border border-brand-border/60"
                }`}
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-full shrink-0 ${
                  isActive
                    ? "bg-brand-primary/15 text-blue-700 dark:text-brand-primaryHover"
                    : "bg-brand-base text-brand-textSecondary border border-brand-border/60"
                }`}>
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-sm font-semibold">{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </>
  );
}
