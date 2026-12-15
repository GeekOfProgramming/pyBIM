"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Globe, ChevronDown, ChevronRight, Briefcase, FileText, Users, Building, Activity, Shield, Terminal, Cog, Calculator, UserCircle, Cpu, GitBranch, Layers, FileCheck2, GraduationCap, BookOpen, Sparkles } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { useTheme } from "@/lib/ThemeContext";
import ThemeToggle from "@/components/ui/ThemeToggle";

const navItems = [
  { href: "/", tKey: "header.nav.home" },
  { href: "/services", tKey: "header.nav.services" },
];

const pyBimLeftMenu = [
  { id: "who_we_are", labelKey: "header.mega.who_we_are", href: "/about" },
  { id: "success_stories", labelKey: "header.mega.success_stories", href: "/success-stories" },
  { id: "education", labelKey: "header.nav.education", href: "/education" },
  { id: "work_with_us", labelKey: "header.mega.work_with_us", href: "/careers" },
  { id: "contact_us", labelKey: "header.mega.contact_us", href: "/contact" },
];

const pyBimRightMenu = {
  who_we_are: [
    { labelKey: "header.mega.manifesto", icon: Terminal, href: "/about#manifesto" },
    { labelKey: "header.mega.philosophy", icon: Layers, href: "/about#philosophy" },
    { labelKey: "header.mega.journey", icon: Activity, href: "/about#journey" },
    { labelKey: "header.mega.impact", icon: FileCheck2, href: "/about#impact" },
    { labelKey: "header.mega.collaboration", icon: Briefcase, href: "/about#collaboration" },
    { labelKey: "header.mega.team", icon: Users, href: "/about#team" },
    { labelKey: "header.mega.bim_ai_architecture", icon: Cpu, href: "/about#bim-ai-architecture" },
  ],
  success_stories: [
    { labelKey: "header.mega.completed_projects", icon: Briefcase, href: "/success-stories#completed-projects" },
    { labelKey: "header.mega.ai_llm_development", icon: Cpu, href: "/success-stories#in-development" },
    { labelKey: "header.mega.research_workstreams", icon: GitBranch, href: "/success-stories#research-workstreams" },
    { labelKey: "header.mega.client_testimonials", icon: Users, href: "/success-stories#testimonials" },
  ],
  work_with_us: [
    { labelKey: "header.mega.careers_how_we_work", icon: Users, href: "/careers#culture" },
    { labelKey: "header.mega.careers_expertise", icon: Layers, href: "/careers#expertise" },
    { labelKey: "header.mega.careers_opportunities", icon: Briefcase, href: "/careers#positions" },
    { labelKey: "header.mega.careers_apply", icon: UserCircle, href: "/careers#apply" },
  ],
  contact_us: [
    { labelKey: "header.mega.audit", icon: Briefcase, href: "/contact#audit" },
    { labelKey: "header.mega.direct_channels", icon: Building, href: "/contact#direct-channels" },
    { labelKey: "header.mega.roi_matrix", icon: Calculator, href: "/contact#calculator" },
    { labelKey: "header.mega.early_access", icon: Sparkles, href: "/contact#priority-queue" },
    { labelKey: "header.mega.faq", icon: Cog, href: "/contact#support" },
  ],
  education: [
    { labelKey: "header.mega.education_overview", icon: GraduationCap, href: "/education#education-intro" },
    { labelKey: "header.mega.education_areas", icon: BookOpen, href: "/education#knowledge-areas" },
  ],
};

const SCROLL_SHRINK_Y = 56;
const SCROLL_EXPAND_Y = 12;

export default function Header({ showSolutionsPreview = false }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [activeMegaMenuItem, setActiveMegaMenuItem] = useState("who_we_are");
  const langButtonRef = useRef(null);
  
  const { t, language, changeLanguage, getLanguageHref, getLocalizedUrl } = useLanguage();
  const { theme, mounted } = useTheme();
  const pathname = usePathname();

  useEffect(() => {
    let rafId1 = 0;
    let rafId2 = 0;
    const syncScrollState = () => {
      const y = window.scrollY;
      setIsScrolled((prev) => {
        if (!prev && y > SCROLL_SHRINK_Y) return true;
        if (prev && y < SCROLL_EXPAND_Y) return false;
        return prev;
      });
    };
    const scheduleSync = () => {
      syncScrollState();
      cancelAnimationFrame(rafId1);
      cancelAnimationFrame(rafId2);
      rafId1 = requestAnimationFrame(() => {
        syncScrollState();
        rafId2 = requestAnimationFrame(syncScrollState);
      });
    };

    scheduleSync();
    window.addEventListener("scroll", syncScrollState, { passive: true });
    window.addEventListener("load", scheduleSync, { passive: true });
    window.addEventListener("pageshow", scheduleSync, { passive: true });
    return () => {
      cancelAnimationFrame(rafId1);
      cancelAnimationFrame(rafId2);
      window.removeEventListener("scroll", syncScrollState);
      window.removeEventListener("load", scheduleSync);
      window.removeEventListener("pageshow", scheduleSync);
    };
  }, [pathname]);

  // Synchronize active mega-menu group with current route (e.g. Success Stories when on /success-stories)
  useEffect(() => {
    if (!pathname) return;
    if (pathname.includes("/success-stories") || pathname.includes("/projects")) {
      setActiveMegaMenuItem("success_stories");
    } else if (pathname.includes("/about")) {
      setActiveMegaMenuItem("who_we_are");
    } else if (pathname.includes("/careers")) {
      setActiveMegaMenuItem("work_with_us");
    } else if (pathname.includes("/contact")) {
      setActiveMegaMenuItem("contact_us");
    } else if (pathname.includes("/education")) {
      setActiveMegaMenuItem("education");
    }
  }, [pathname]);

  // Close mega menu or language switcher on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (megaMenuOpen) {
          setMegaMenuOpen(false);
        }
        if (langOpen) {
          setLangOpen(false);
          langButtonRef.current?.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [megaMenuOpen, langOpen]);

  // Reset desktop Mega Menu state when crossing below lg breakpoint (< 1024px)
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mql = window.matchMedia("(min-width: 1024px)");
    const handleBreakpointChange = (e) => {
      if (!e.matches) {
        setMegaMenuOpen(false);
      }
    };
    mql.addEventListener("change", handleBreakpointChange);
    return () => mql.removeEventListener("change", handleBreakpointChange);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  const visibleNavItems = showSolutionsPreview
    ? [...navItems, { href: "/solutions", tKey: "header.nav.solutions" }]
    : navItems;

  return (
    <header className={`sticky top-0 z-[1000] border-b border-brand-border bg-white/95 dark:bg-brand-base/90 dark:border-white/10 backdrop-blur-xl transition-[padding,box-shadow,background-color] duration-200 ${isScrolled ? "py-2 shadow-sm" : "py-4"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 lg:px-8">
        <Link href={`/${language}`} className="flex items-center gap-4 text-left" aria-label={t("header.brand.aria_label")}>
          <div className="flex items-center">
            <Image
              src="/images/shared/brand/logo_black_transparent.png"
              alt={t("header.brand.logo_alt")}
              width={180}
              height={80}
              className={`block dark:hidden w-auto object-contain transition-[height] duration-200 ${isScrolled ? "h-10" : "h-14"}`}
              priority
            />
            <Image
              src="/images/shared/brand/logo_white_transparent.png"
              alt={t("header.brand.logo_alt")}
              width={180}
              height={80}
              className={`hidden dark:block w-auto object-contain transition-[height] duration-200 ${isScrolled ? "h-10" : "h-14"}`}
              priority
            />
          </div>
        </Link>
        <nav className="hidden items-center gap-2 text-sm lg:flex">
          {visibleNavItems.map((item) => {
            const localizedHref = getLocalizedUrl(item.href);
            const isActive = item.href === "/"
              ? (pathname === localizedHref || pathname === item.href)
              : (pathname === localizedHref || pathname === item.href || pathname?.startsWith(localizedHref + "/"));
            return (
              <Link 
                key={item.href} 
                href={localizedHref}
                aria-current={isActive ? "page" : undefined}
                className={`transition px-4 py-2 rounded-full font-medium ${isActive ? "text-blue-700 dark:text-brand-primary bg-brand-primary/10" : "text-brand-textSecondary hover:text-brand-primary hover:bg-brand-surface"}`}
              >
                {t(item.tKey)}
              </Link>
            );
          })}

          {/* Megamenu Trigger */}
          <div 
            className="relative"
            onPointerEnter={(e) => { if (e.pointerType !== "touch") setMegaMenuOpen(true); }}
            onPointerLeave={(e) => { if (e.pointerType !== "touch") setMegaMenuOpen(false); }}
          >
            <button 
              id="pybim-megamenu-trigger"
              aria-haspopup="true"
              aria-expanded={megaMenuOpen}
              aria-controls="pybim-megamenu-dropdown"
              onClick={() => setMegaMenuOpen(!megaMenuOpen)}
              className={`flex items-center gap-1 transition px-4 py-2 rounded-full font-medium ${megaMenuOpen ? 'text-brand-primary bg-brand-surface' : 'text-brand-textSecondary hover:text-brand-primary hover:bg-brand-surface'}`}
            >
              {t("header.nav.pybim")} <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${megaMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Megamenu Dropdown - Unconditionally rendered in HTML for crawler discovery, toggled via CSS */}
            <div
              id="pybim-megamenu-dropdown"
              role="region"
              aria-label={t("header.mega.aria_label")}
              aria-hidden={!megaMenuOpen}
              className={`absolute top-full left-1/2 -translate-x-1/2 pt-4 z-[1000] transition-all duration-200 w-[600px] ${
                megaMenuOpen
                  ? "opacity-100 visible translate-y-0 pointer-events-auto"
                  : "opacity-0 invisible -translate-y-2 pointer-events-none"
              }`}
            >
              <div className="bg-white dark:bg-slate-900 border border-brand-border dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex ring-1 ring-black/5 dark:ring-white/5">

                {/* Primary Groups Column (Leftmost) */}
                <div className="w-[38%] bg-brand-surface dark:bg-slate-950/60 border-r border-brand-border dark:border-slate-800 p-4 flex flex-col gap-1 shrink-0">
                  {pyBimLeftMenu.map(item => {
                    const localizedHref = getLocalizedUrl(item.href);
                    const isCurrentPath = pathname === localizedHref || pathname.startsWith(localizedHref + "/") || pathname.startsWith(localizedHref + "#");
                    const isSelectedGroup = activeMegaMenuItem === item.id;
                    return (
                      <Link
                        key={item.id}
                        href={localizedHref}
                        onMouseEnter={() => setActiveMegaMenuItem(item.id)}
                        onFocus={() => setActiveMegaMenuItem(item.id)}
                        onClick={() => setMegaMenuOpen(false)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${
                          isSelectedGroup
                            ? 'bg-white dark:bg-slate-800 shadow-sm text-brand-primary dark:text-blue-400 font-bold'
                            : isCurrentPath
                            ? 'text-brand-primary dark:text-blue-400 font-semibold bg-white/50 dark:bg-slate-800/40'
                            : 'text-brand-textSecondary hover:bg-white dark:hover:bg-slate-800/60 hover:text-brand-primary font-medium'
                        }`}
                      >
                        <span className="text-sm tracking-wide">{t(item.labelKey)}</span>
                        <ChevronRight className={`w-4 h-4 transition-transform ${isSelectedGroup ? 'translate-x-1 text-brand-primary' : 'text-transparent'}`} />
                      </Link>
                    );
                  })}
                </div>

                {/* Right Submenu Column for all groups */}
                <div className="w-[62%] bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col justify-start max-h-[min(70vh,520px)] overflow-y-auto">
                  <div className="flex flex-col gap-1.5">
                    {pyBimRightMenu[activeMegaMenuItem]?.map((subItem, idx) => {
                      const Icon = subItem.icon;
                      return (
                        <Link
                          key={idx}
                          href={getLocalizedUrl(subItem.href)}
                          onClick={() => setMegaMenuOpen(false)}
                          className="group flex items-center gap-3.5 p-2 rounded-lg hover:bg-brand-surface dark:hover:bg-slate-800/60 transition min-h-[44px]"
                        >
                          <div className="shrink-0 w-9 h-9 rounded-full bg-brand-surface dark:bg-slate-800 border border-brand-border dark:border-slate-700 flex items-center justify-center text-brand-primary group-hover:bg-brand-primary group-hover:text-white transition-all">
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-semibold text-sm text-brand-textPrimary group-hover:text-brand-primary transition-colors leading-snug">{t(subItem.labelKey)}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

              </div>
            </div>
          </div>
        </nav>
        <div className="flex items-center gap-3">
          
          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Language Dropdown */}
          <div className="relative">
            <button
              ref={langButtonRef}
              id="language-switcher-button"
              type="button"
              aria-label={t("header.lang_switcher.aria_label")}
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-controls="language-switcher-menu"
              onClick={() => setLangOpen(!langOpen)}
              className="flex items-center gap-2 bg-brand-surface border border-brand-border px-3 py-2 rounded-full transition hover:border-brand-primary/50 hover:bg-brand-surfaceHover"
            >
              <Globe className="w-4 h-4 text-brand-textSecondary" />
              <span className="text-xs font-bold text-brand-textSecondary uppercase">{language}</span>
            </button>
            {langOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)}></div>
                <div id="language-switcher-menu" className="absolute right-0 mt-2 w-24 bg-brand-base border border-brand-border rounded-xl overflow-hidden shadow-lg z-50">
                  {['en', 'it', 'de'].map(lang => {
                    const href = getLanguageHref ? getLanguageHref(lang) : `/${lang}`;
                    const isExternal = href.startsWith('http');
                    const className = `block w-full text-left px-4 py-3 text-sm font-bold uppercase transition ${language === lang ? 'bg-brand-primary/10 text-blue-700 dark:text-brand-primary' : 'text-brand-textSecondary hover:bg-brand-surface'}`;

                    if (isExternal) {
                      return (
                        <a
                          key={lang}
                          href={href}
                          onClick={() => {
                            if (typeof changeLanguage === 'function') {
                              changeLanguage(lang);
                            }
                            setLangOpen(false);
                          }}
                          className={className}
                        >
                          {lang}
                        </a>
                      );
                    }

                    return (
                      <Link
                        key={lang}
                        href={href}
                        onClick={() => {
                          if (typeof changeLanguage === 'function') {
                            changeLanguage(lang);
                          }
                          setLangOpen(false);
                        }}
                        className={className}
                      >
                        {lang}
                      </Link>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <Link href={`/${language}/portal/dashboard`} className="hidden rounded-full bg-brand-accentAction px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-brand-accentOnAction shadow-md transition hover:bg-brand-accentHover hover:-translate-y-0.5 md:flex items-center gap-2 font-mono">
            <Shield className="w-3.5 h-3.5 text-brand-accentOnAction" />
            {t("header.portal_btn")}
          </Link>
        </div>
      </div>
    </header>
  );
}
