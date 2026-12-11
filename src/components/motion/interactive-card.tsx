"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import { cx } from "@/lib/utils";

/**
 * Wraps a `.card`: a spotlight follows the pointer and the card tilts slightly in 3D.
 * Mouse/pen only (touch keeps the plain hover/focus lift); the tilt is off with reduced motion (CSS).
 */
export function InteractiveCard({
  children,
  className,
  tilt = 5,
}: {
  children: ReactNode;
  className?: string;
  /** Maximum tilt in degrees (0 = spotlight only). */
  tilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--px", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--py", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--rx", `${((0.5 - py) * tilt).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((px - 0.5) * tilt * 1.3).toFixed(2)}deg`);
    });
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    cancelAnimationFrame(frame.current);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    <div ref={ref} onPointerMove={onMove} onPointerLeave={onLeave} className={cx("ix h-full", className)}>
      {children}
    </div>
  );
}
