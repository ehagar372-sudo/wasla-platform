"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import * as m from "motion/react-m";
import { Menu, X } from "lucide-react";
import { NavLinks, type NavLink } from "./nav-links";
import { useI18n } from "@/lib/i18n/provider";

const ease = [0.22, 1, 0.36, 1] as const;

/** Navigation for small screens: unfolds from the header, links enter one by one, the page behind dims.
 * Closes on Escape, on the dimmed area, and when a link is chosen. */
export function MobileMenu({ links, children }: { links: NavLink[]; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { t } = useI18n();
  const pathname = usePathname();

  // Close whenever the route changes (covers every navigation, not just link clicks).
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = previous;
    };
  }, [open]);

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
        onClick={() => setOpen((v) => !v)}
        className="relative grid size-10 place-items-center overflow-hidden rounded-full border border-border bg-surface transition-colors hover:bg-lavender active:scale-95"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={open ? "close" : "open"}
            initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="grid place-items-center"
          >
            {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </m.span>
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            key="backdrop"
            aria-hidden="true"
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-x-0 top-full h-[100dvh] bg-[rgb(19_14_31/0.4)]"
          />
        )}
        {open && (
          <m.div
            key="panel"
            id="mobile-nav"
            initial={{ opacity: 0, y: -10, clipPath: "inset(0% 0% 100% 0% round 0 0 1.5rem 1.5rem)" }}
            animate={{ opacity: 1, y: 0, clipPath: "inset(0% 0% 0% 0% round 0 0 1.5rem 1.5rem)" }}
            exit={{ opacity: 0, y: -8, clipPath: "inset(0% 0% 100% 0% round 0 0 1.5rem 1.5rem)" }}
            transition={{ duration: 0.45, ease }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto rounded-b-3xl border-b border-border bg-bg px-4 pb-6 pt-3 shadow-lg sm:px-8"
          >
            <nav aria-label={t.nav.primary}>
              <NavLinks
                links={links}
                pillId="mobile"
                stagger
                onNavigate={() => setOpen(false)}
                className="flex flex-col gap-1"
                linkClassName="flex w-full min-h-12 items-center rounded-xl px-4 text-base"
              />
            </nav>
            <m.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 + links.length * 0.05, ease }}
              className="mt-4 flex flex-col gap-3 border-t border-border pt-4"
              onClick={() => setOpen(false)}
            >
              {children}
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
