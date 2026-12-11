"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useI18n } from "@/lib/i18n/provider";

const CURTAIN_IN_MS = 520; // must cover the CSS curtain-in duration + delay
const CURTAIN_OUT_MS = 720;
const SAFETY_MS = 8000;

type Mode = "soft" | "curtain" | null;

/**
 * Drives page transitions without touching routing or data loading:
 * - a link to another page sweeps a brand curtain across (in the reading direction), and the new page
 *   rises in as it leaves; filter/search changes on the same page only dim and restore the content;
 * - a thin progress bar shows while the next page loads;
 * - while the language switches, the page dims until the new language has rendered.
 * Everything is expressed as data-attributes on <html>; the visuals live in globals.css.
 */
export function RouteTransitions() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { locale } = useI18n();
  const key = `${pathname}?${searchParams.toString()}`;

  const state = useRef({ mode: null as Mode, startedAt: 0, lastKey: key, timers: [] as number[] });
  const finishRef = useRef<() => void>(() => {});

  // The opening intro only delays the first paint's animations; drop it once it has played.
  useEffect(() => {
    const t = window.setTimeout(() => document.documentElement.classList.remove("intro"), 2200);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const s = state.current;
    const clearTimers = () => {
      s.timers.forEach((t) => window.clearTimeout(t));
      s.timers = [];
    };

    function finish() {
      clearTimers();
      delete html.dataset.navigating;
      if (s.mode === "curtain") {
        const wait = Math.max(0, CURTAIN_IN_MS - (performance.now() - s.startedAt));
        html.style.setProperty("--route-delay", `${Math.round(wait + 140)}ms`);
        html.dataset.routeAnim = "curtain";
        s.timers.push(
          window.setTimeout(() => {
            html.dataset.curtain = "out";
            s.timers.push(window.setTimeout(() => delete html.dataset.curtain, CURTAIN_OUT_MS));
          }, wait),
        );
      } else {
        html.style.setProperty("--route-delay", "0ms");
        html.dataset.routeAnim = "soft";
      }
      s.mode = null;
    }
    finishRef.current = finish;

    function begin(url: URL) {
      const here = new URL(window.location.href);
      if (url.origin !== here.origin) return;
      if (url.pathname === here.pathname && url.search === here.search) return; // same page or #hash
      clearTimers();
      delete html.dataset.curtain;
      if (url.pathname !== here.pathname && !reduce.matches) {
        s.mode = "curtain";
        s.startedAt = performance.now();
        html.dataset.curtain = "in";
      } else {
        s.mode = "soft";
      }
      html.dataset.navigating = s.mode;
      // Never leave the curtain up if a navigation is cancelled or fails.
      s.timers.push(window.setTimeout(finish, SAFETY_MS));
    }

    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || /^(mailto|tel):/i.test(href)) return;
      begin(new URL(anchor.href, window.location.href));
    }

    function onSubmit(e: SubmitEvent) {
      const form = e.target as HTMLFormElement | null;
      if (!form || form.method.toLowerCase() !== "get") return;
      const action = form.getAttribute("action");
      if (!action) return;
      const url = new URL(action, window.location.href);
      const params = new URLSearchParams();
      new FormData(form).forEach((value, name) => {
        if (typeof value === "string") params.append(name, value);
      });
      url.search = params.toString();
      begin(url);
    }

    // Capture phase: runs before Next's <Link> handler, but never prevents or alters navigation.
    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      clearTimers();
    };
  }, []);

  // A new route has rendered: lift the curtain / restore the content.
  useEffect(() => {
    const s = state.current;
    if (s.lastKey === key) return;
    s.lastKey = key;
    finishRef.current();
  }, [key]);

  // The new language has rendered: undim the page.
  const lastLocale = useRef(locale);
  useEffect(() => {
    if (lastLocale.current === locale) return;
    lastLocale.current = locale;
    const id = requestAnimationFrame(() => delete document.documentElement.dataset.langSwitching);
    return () => cancelAnimationFrame(id);
  }, [locale]);

  return null;
}
