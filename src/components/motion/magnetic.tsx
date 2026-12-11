"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

/** Pulls its child a few pixels toward the pointer (mouse only). Used on the main calls to action. */
export function Magnetic({ children, strength = 6 }: { children: ReactNode; strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  function onMove(e: PointerEvent<HTMLSpanElement>) {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2 * strength;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2 * strength;
    el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
  }

  function onLeave() {
    if (ref.current) ref.current.style.translate = "";
  }

  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className="inline-flex transition-[translate] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
    >
      {children}
    </span>
  );
}
