"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * The sticky header element. Adds a soft shadow once the page scrolls, slides away while scrolling down
 * and returns on the first scroll up (never while the mobile menu is open or the keyboard is inside it),
 * and shows a thin reading-progress line. Navigation and auth content are passed in unchanged.
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const pathname = usePathname();

  useEffect(() => setHidden(false), [pathname]);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      setScrolled(y > 8);
      const el = ref.current;
      const menuOpen = Boolean(document.getElementById("mobile-nav"));
      const active = document.activeElement;
      const keyboardInside = Boolean(el && active && el.contains(active) && active.matches(":focus-visible"));
      if (menuOpen || keyboardInside || y < 160) setHidden(false);
      else if (y > lastY + 6) setHidden(true);
      else if (y < lastY - 6) setHidden(false);
      lastY = y;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      ref={ref}
      data-scrolled={scrolled}
      data-hidden={hidden}
      onFocusCapture={() => setHidden(false)}
      className="site-header header-enter sticky top-0 z-40 border-b border-border/70 bg-bg/90 backdrop-blur-md"
    >
      {children}
      <span aria-hidden="true" className="scroll-progress" />
    </header>
  );
}
