"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 400;
const STEP = 88;
const EASE = "cubic-bezier(0.18, 1, 0.32, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type DropFrom = "top" | "bottom" | "left" | "right";

const OFFSET: Record<DropFrom, { x: number; y: number }> = {
  top: { x: 0, y: -46 },
  bottom: { x: 0, y: 46 },
  left: { x: -46, y: 0 },
  right: { x: 46, y: 0 },
};

export type TopDownLettersProps = {
  text?: string;
  /** The side each letter drops in from. */
  from?: DropFrom;
  /** Wait before the first letter, in ms. */
  delay?: number;
  /** Gap between two letters, in ms. */
  stagger?: number;
  /** Play again after the last letter. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Letters step down from above like a staircase, one symbol at a time, with no
 * blur. The tall drop and quick settle is what makes the staircase read.
 */
export function TopDownLetters({
  text = "Top down letters",
  from = "top",
  delay = 0,
  stagger = STEP,
  loop = false,
  className,
  style,
}: TopDownLettersProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cycle, setCycle] = useState(0);
  const letters = graphemes(text);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setCycle((n) => n + 1), delay + letters.length * stagger + DURATION + 700);
    return () => clearTimeout(id);
  }, [loop, cycle, delay, stagger, letters.length]);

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
  }, [cycle, from, delay, stagger, text]);

  return (
    <span ref={ref} aria-label={text} className={className} style={style}>
      {letters.map((letter, i) => (
        <span key={i} aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}>
          {letter === " " ? "\u00A0" : letter}
        </span>
      ))}
    </span>
  );
}

export default TopDownLetters;
