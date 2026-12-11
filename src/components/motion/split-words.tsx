import type { CSSProperties } from "react";
import { cx } from "@/lib/utils";

/**
 * Animates a heading word by word. Text is split on spaces only — never into letters — so Arabic words
 * keep their joined letter shapes and the text reads normally for screen readers and search engines.
 * mode "enter": plays on first paint (heroes). mode "reveal": plays when the surrounding <Reveal> enters view.
 */
export function SplitWords({
  text,
  mode = "enter",
  delay = 0,
  className,
}: {
  text: string;
  mode?: "enter" | "reveal";
  delay?: number;
  className?: string;
}) {
  let index = 0;
  return (
    <span
      className={cx(mode === "enter" ? "split-enter" : "split-reveal", className)}
      style={mode === "enter" ? ({ "--d": `${delay}ms` } as CSSProperties) : undefined}
    >
      {text.split(/(\s+)/).map((part, i) =>
        part === "" || /^\s+$/.test(part) ? (
          part
        ) : (
          <span key={i} className="split-word" style={{ "--i": index++ } as CSSProperties}>
            {part}
          </span>
        ),
      )}
    </span>
  );
}
