"use client";

import type { MouseEvent } from "react";
import { Moon, Sun } from "lucide-react";
import { useI18n } from "@/lib/i18n/provider";

/**
 * Toggles the "dark" class on <html> and remembers the choice. The icons switch via CSS, so there is no
 * hydration mismatch. Where the View Transitions API exists, the new theme spreads in a circle from the
 * button; otherwise (and with reduced motion) it switches instantly.
 */
export function ThemeToggle() {
  const { t } = useI18n();

  function apply() {
    const isDark = document.documentElement.classList.toggle("dark");
    try {
      localStorage.setItem("wasla-theme", isDark ? "dark" : "light");
    } catch {
      /* storage unavailable: the choice just won't persist */
    }
  }

  function toggle(e: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (typeof document.startViewTransition !== "function" || reduce) {
      apply();
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    root.classList.add("theme-vt");
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    transition.finished.finally(() => root.classList.remove("theme-vt"));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={t.nav.toggleTheme}
      title={t.nav.toggleTheme}
      className="relative grid size-10 place-items-center overflow-hidden rounded-full border border-border bg-surface text-text transition-colors hover:bg-lavender active:scale-95"
    >
      <Moon className="theme-icon theme-icon-moon size-[1.15rem]" aria-hidden="true" />
      <Sun className="theme-icon theme-icon-sun size-[1.15rem]" aria-hidden="true" />
    </button>
  );
}
