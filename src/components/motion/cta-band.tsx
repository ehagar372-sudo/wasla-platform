import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";
import { SplitWords } from "./split-words";

/**
 * Closing call-to-action panel: zooms gently into place as it scrolls in, with a slowly panning brand
 * gradient, a drifting light orb and the WASLA rings turning in the corner. Buttons are passed in.
 */
export function CtaBand({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <Reveal variant="scale">
      <div className="cta-band sd-zoom relative isolate overflow-hidden rounded-[2rem] px-6 py-14 text-center text-white sm:px-14 sm:py-20">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -top-24 -end-24 -z-10 size-72 rounded-full bg-white/10 blur-2xl"
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 200 120"
          className="animate-spin-slow pointer-events-none absolute -bottom-16 -start-16 -z-10 w-64 opacity-[0.14]"
        >
          <circle cx="78" cy="60" r="46" fill="none" stroke="#fff" strokeWidth="10" />
          <circle cx="122" cy="60" r="46" fill="none" stroke="#fff" strokeWidth="10" />
        </svg>
        <h2 className="relative mx-auto max-w-2xl text-3xl font-extrabold sm:text-4xl">
          <SplitWords text={title} mode="reveal" />
        </h2>
        {text && <p className="heading-text relative mx-auto mt-4 max-w-xl text-lg leading-8 text-white/85">{text}</p>}
        <div className="heading-text relative mt-9 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </Reveal>
  );
}
