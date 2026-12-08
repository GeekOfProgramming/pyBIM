"use client";

import { useTheme } from "@/lib/ThemeContext";
import { useLanguage } from "@/lib/LanguageContext";
import { Sun, Moon } from "lucide-react";

export default function ThemeToggle() {
  const { theme, toggleTheme, mounted } = useTheme();
  const { t } = useLanguage();

  if (!mounted) {
    return (
      <div className="w-9 h-9 rounded-full bg-brand-surface border border-brand-border" />
    );
  }

  const isDark = theme === "dark";
  const label = isDark ? t("theme.switch_light") : t("theme.switch_dark");

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label={label}
      title={label}
      className="relative flex items-center justify-center w-9 h-9 rounded-full bg-brand-surface border border-brand-border text-brand-textSecondary hover:text-brand-primary hover:border-brand-primary/50 transition-all duration-300 hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-actionPrimary focus-visible:ring-offset-2 focus-visible:ring-offset-brand-base shadow-sm overflow-hidden"
    >
      <div className={`transition-transform duration-500 motion-reduce:transition-none ${isDark ? "rotate-180 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}>
        <Moon className="w-4 h-4 text-brand-textSecondary" />
      </div>
      <div className={`absolute transition-transform duration-500 motion-reduce:transition-none ${isDark ? "rotate-0 scale-100 opacity-100 text-brand-warning" : "-rotate-180 scale-0 opacity-0"}`}>
        <Sun className="w-4 h-4 text-brand-warning" />
      </div>
    </button>
  );
}
