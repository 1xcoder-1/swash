"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 850;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export type SweepFrom = "left" | "right" | "top" | "bottom";

const OFFSET: Record<SweepFrom, { x: number; y: number }> = {
  left: { x: -22, y: 0 },
  right: { x: 22, y: 0 },
  top: { x: 0, y: -16 },
  bottom: { x: 0, y: 16 },
};

export type ShimmerSweepProps = {
  text?: string;
  /** The side the line sweeps in from. */
  from?: SweepFrom;
  /** Wait before the sweep, in ms. */
  delay?: number;
  /** Start blur in px. */
  blur?: number;
  /** Play again after the sweep. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * A whole line that glides in from one side while it comes out of a wide blur
 * and fades up. One calm move, good for a hero title.
 */
export function ShimmerSweep({
  text = "A calm sweep across the line",
  from = "left",
  delay = 0,
  blur = 8,
  loop = false,
  className,
  style,
}: ShimmerSweepProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setCycle((n) => n + 1), delay + DURATION + 900);
    return () => clearTimeout(id);
  }, [loop, cycle, delay]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = OFFSET[from];
    const anim = el.animate(
      [
        { filter: `blur(${blur}px)`, opacity: 0, transform: `translate(${off.x}px, ${off.y}px)` },
        { filter: "blur(0px)", opacity: 1, transform: "translate(0px, 0px)" },
      ],
      { duration: DURATION, delay, easing: EASE, fill: "backwards" },
    );
    return () => anim.cancel();
  }, [cycle, from, delay, blur, text]);

  return (
    <span aria-label={text} className={className} style={style}>
      <span ref={ref} aria-hidden="true" style={{ display: "inline-block" }}>
        {text}
      </span>
    </span>
  );
}

export default ShimmerSweep;
