"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as m from "motion/react-m";
import { cx } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/provider";
import { localeMeta } from "@/lib/i18n/dictionaries";

export interface NavLink {
  href: string;
  label: string;
}

const spring = { type: "spring", stiffness: 420, damping: 36, mass: 0.8 } as const;

/**
 * Navigation links with a soft highlight that glides to the hovered/focused link and rests on the
 * current page, plus a small indicator under the active link that slides when the page changes.
 * `stagger` makes the items enter one by one (used when the mobile menu opens).
 */
export function NavLinks({
  links,
  className,
  linkClassName,
  onNavigate,
  pillId = "nav",
  stagger = false,
}: {
  links: NavLink[];
  className?: string;
  linkClassName?: string;
  onNavigate?: () => void;
  /** Unique per list so the desktop and mobile indicators animate independently. */
  pillId?: string;
  stagger?: boolean;
}) {
  const pathname = usePathname();
  const { locale } = useI18n();
  const [hovered, setHovered] = useState<string | null>(null);
  const fromX = localeMeta[locale].dir === "rtl" ? 18 : -18;

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const activeHref = links.find((l) => isActive(l.href))?.href ?? null;
  const pillHref = hovered ?? activeHref;

  return (
    <ul className={className} onMouseLeave={() => setHovered(null)} onBlur={() => setHovered(null)}>
      {links.map((link, index) => {
        const active = link.href === activeHref;
        return (
          <m.li
            key={link.href}
            className="relative"
            initial={stagger ? { opacity: 0, x: fromX } : false}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.45, delay: stagger ? 0.06 + index * 0.05 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href={link.href}
              onClick={onNavigate}
              onMouseEnter={() => setHovered(link.href)}
              onFocus={() => setHovered(link.href)}
              aria-current={active ? "page" : undefined}
              className={cx(
                "relative isolate inline-flex whitespace-nowrap rounded-full px-3.5 py-2 text-[0.95rem] font-semibold transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                active ? "font-bold text-accent" : "text-muted hover:text-text",
                linkClassName,
              )}
            >
              {pillHref === link.href && (
                <m.span
                  layoutId={`${pillId}-pill`}
                  aria-hidden="true"
                  transition={spring}
                  className="absolute inset-0 -z-10 rounded-[inherit] bg-lavender"
                />
              )}
              {active && (
                <m.span
                  layoutId={`${pillId}-dot`}
                  aria-hidden="true"
                  transition={spring}
                  className="absolute inset-x-0 bottom-1 mx-auto h-[3px] w-4 rounded-full bg-primary"
                />
              )}
              {link.label}
            </Link>
          </m.li>
        );
      })}
    </ul>
  );
}
