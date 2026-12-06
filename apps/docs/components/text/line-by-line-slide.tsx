"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 900;
const STEP = 120;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type SlideFrom = "left" | "right" | "top" | "bottom";

const OFFSET: Record<SlideFrom, { x: number; y: number }> = {
  left: { x: -48, y: 0 },
  right: { x: 48, y: 0 },
  top: { x: 0, y: -40 },
  bottom: { x: 0, y: 40 },
};

export type LineByLineSlideProps = {
  /** Use "\n" to start a new line, or pass `lines`. */
  text?: string;
  /** One line per item; takes priority over `text`. */
  lines?: string[];
  /** The side each line comes in from. */
  from?: SlideFrom;
  /** Wait before the first line, in ms. */
  delay?: number;
  /** Gap between two lines, in ms. */
  stagger?: number;
  /** Play again after the last line. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** A paragraph reveal where each line glides in from one side, one after another. */
export function LineByLineSlide({
  text = "Big words\nin a few lines",
  lines,
  from = "left",
  delay = 0,
  stagger = STEP,
  loop = false,
  className,
  style,
}: LineByLineSlideProps) {
  const rows = lines ?? text.split("\n");
  const ref = useRef<HTMLSpanElement>(null);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(
      () => setCycle((n) => n + 1),
      delay + Math.max(0, rows.length - 1) * stagger + DURATION + 700,
    );
    return () => clearTimeout(id);
  }, [loop, cycle, delay, stagger, rows.length]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = OFFSET[from];
    const anims = (Array.from(el.children) as HTMLElement[]).map((node, i) =>
      node.animate(
        [
          { opacity: 0, transform: `translate(${off.x}px, ${off.y}px)` },
          { opacity: 1, transform: "translate(0px, 0px)" },
        ],
        { duration: DURATION, delay: delay + i * stagger, easing: EASE, fill: "backwards" },
      ),
    );
    return () => anims.forEach((anim) => anim.cancel());
  }, [cycle, from, delay, stagger, text, rows.length]);

  return (
    <span ref={ref} aria-label={rows.join(" ")} className={className} style={{ display: "block", ...style }}>
      {rows.map((line, i) => (
        <span key={i} aria-hidden="true" style={{ display: "block", whiteSpace: "pre-wrap" }}>
          {line}
        </span>
      ))}
    </span>
  );
}

export default LineByLineSlide;
