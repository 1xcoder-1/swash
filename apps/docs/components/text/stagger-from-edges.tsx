"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 620;
const STEP = 22;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Where the letters come from, and in which order they start. */
export type StaggerDirection = "edges" | "center" | "left" | "right" | "top" | "bottom";

const OFFSET: Record<StaggerDirection, { x: number; y: number }> = {
  edges: { x: 0, y: 12 },
  center: { x: 0, y: 12 },
  left: { x: -18, y: 0 },
  right: { x: 18, y: 0 },
  top: { x: 0, y: -12 },
  bottom: { x: 0, y: 12 },
};

/** Split into letters, keeping emoji and joined emoji in one piece. */
export function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** Step number for a letter: 0 starts first. */
export function staggerRank(index: number, length: number, from: StaggerDirection): number {
  const last = length - 1;
  if (from === "center") return Math.abs(index - last / 2);
  if (from === "right") return last - index;
  if (from === "left" || from === "top" || from === "bottom") return index;
  return Math.min(index, last - index);
}

export type StaggerFromEdgesProps = {
  text?: string;
  /** Edges and center order the steps; left, right, top and bottom also set the side. */
  from?: StaggerDirection;
  /** Wait before the first letter, in ms. */
  delay?: number;
  /** Gap between two letters, in ms. */
  stagger?: number;
  /** Play again after the last letter. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * Apple-style reveal where letters start at both edges and gather toward the
 * middle. Emoji stay whole and are counted like any other letter.
 */
export function StaggerFromEdges({
  text = "Stagger from edges",
  from = "edges",
  delay = 0,
  stagger = STEP,
  loop = false,
  className,
  style,
}: StaggerFromEdgesProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cycle, setCycle] = useState(0);
  const letters = graphemes(text);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let last = 0;
    for (let i = 0; i < letters.length; i++) last = Math.max(last, staggerRank(i, letters.length, from));
    const id = setTimeout(() => setCycle((n) => n + 1), delay + last * stagger + DURATION + 700);
    return () => clearTimeout(id);
  }, [loop, cycle, delay, stagger, from, letters.length]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = OFFSET[from];
    const anims = (Array.from(el.children) as HTMLElement[]).map((node, i) =>
      node.animate(
        [
          { filter: "blur(3px)", opacity: 0, transform: `translate(${off.x}px, ${off.y}px)` },
          { filter: "blur(0px)", opacity: 1, transform: "translate(0px, 0px)" },
        ],
        {
          duration: DURATION,
          delay: delay + staggerRank(i, el.children.length, from) * stagger,
          easing: EASE,
          fill: "backwards",
        },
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

export default StaggerFromEdges;
