"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cx } from "@/lib/utils";

export type RevealVariant = "up" | "fade" | "scale" | "start" | "end" | "blur" | "media" | "stagger" | "none";

/* One IntersectionObserver shared by every Reveal on the page (cheaper than one per element). */
let sharedObserver: IntersectionObserver | null = null;
const callbacks = new WeakMap<Element, () => void>();

function observe(el: Element, onEnter: () => void): () => void {
  if (typeof IntersectionObserver === "undefined") {
    onEnter();
    return () => {};
  }
  if (!sharedObserver) {
    sharedObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const fn = callbacks.get(entry.target);
          callbacks.delete(entry.target);
          sharedObserver?.unobserve(entry.target);
          fn?.();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
  }
  callbacks.set(el, onEnter);
  sharedObserver.observe(el);
  return () => {
    callbacks.delete(el);
    sharedObserver?.unobserve(el);
  };
}

/**
 * Animates content in when it scrolls into view. Content stays visible without JavaScript and for
 * people who prefer reduced motion. Variants: up (default), fade, scale, start/end (follow the reading
 * direction), blur, media (clip reveal for images), stagger (children one after another), none
 * (only nested pieces such as headings animate).
 */
export function Reveal({
  children,
  className,
  delay = 0,
  variant = "up",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return observe(el, () => setShown(true));
  }, []);

  return (
    <div
      ref={ref}
      data-reveal={variant}
      style={{ "--rd": `${delay}ms` } as CSSProperties}
      className={cx("reveal", shown && "in", className)}
    >
      {children}
    </div>
  );
}
