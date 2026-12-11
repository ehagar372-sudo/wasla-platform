import type { ReactNode } from "react";

/**
 * Re-mounts on every navigation, so each page plays its entrance (see .route-stage in globals.css;
 * the animation is enabled by <RouteTransitions> after the first navigation, not on the first load).
 */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="route-stage">{children}</div>;
}
