"use client";

import { Globe } from "lucide-react";

/** Submit button of the language form: dims the page while the other language loads (see RouteTransitions). */
export function LanguageButton({ label, ariaLabel, lang }: { label: string; ariaLabel: string; lang: string }) {
  function onClick() {
    const root = document.documentElement;
    root.dataset.langSwitching = "1";
    window.setTimeout(() => delete root.dataset.langSwitching, 4000);
  }

  return (
    <button
      type="submit"
      lang={lang}
      aria-label={ariaLabel}
      onClick={onClick}
      className="lang-btn inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-surface px-3 text-sm font-semibold transition-colors hover:bg-lavender active:scale-95"
    >
      <Globe className="lang-globe size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
