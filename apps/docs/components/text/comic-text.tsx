"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const DURATION = 600;
const EASE = "cubic-bezier(0.175, 0.885, 0.32, 1.275)";
const DOT = "#EF4444";
const PAPER = "#FACC15";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The side the block pops in from. center is the plain pop. */
export type ComicFrom = "center" | "left" | "right" | "top" | "bottom";

const OFFSET: Record<ComicFrom, { x: number; y: number }> = {
  center: { x: 0, y: 0 },
  left: { x: -40, y: 0 },
  right: { x: 40, y: 0 },
  top: { x: 0, y: -30 },
  bottom: { x: 0, y: 30 },
};

export type ComicTextProps = {
  text?: string;
  /** The side the block pops in from. */
  from?: ComicFrom;
  /** Type size in rem. */
  fontSize?: number;
  /** Pop again after the entrance. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

/**
 * A comic-book shout: heavy caps, a thick black outline, a yellow halftone
 * fill and a hard drop shadow. The block pops in with a small overshoot.
 */
export function ComicText({
  text = "Boom!",
  from = "center",
  fontSize = 5,
  loop = false,
  className,
  style,
}: ComicTextProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setCycle((n) => n + 1), 2600);
    return () => clearTimeout(id);
  }, [loop, cycle]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = OFFSET[from];
    const anim = el.animate(
      [
        {
          opacity: 0,
          transform: `translate(${off.x}px, ${off.y}px) scale(0.8) rotate(-2deg) skewX(-10deg)`,
        },
        { opacity: 1, transform: "translate(0px, 0px) scale(1) rotate(0deg) skewX(-10deg)" },
      ],
      { duration: DURATION, easing: EASE, fill: "backwards" },
    );
    return () => anim.cancel();
  }, [cycle, from]);

  return (
    <div
      ref={ref}
      className={`text-center select-none ${className ?? ""}`.trim()}
      style={{
        fontSize: `${fontSize}rem`,
        fontFamily: "var(--font-comic, 'Bangers'), 'Comic Sans MS', Impact, sans-serif",
        fontWeight: 900,
        WebkitTextStroke: `${fontSize * 0.35}px #000000`,
        transform: "skewX(-10deg)",
        textTransform: "uppercase",
        filter: `drop-shadow(5px 5px 0px #000000) drop-shadow(3px 3px 0px ${DOT})`,
        backgroundColor: PAPER,
        backgroundImage: `radial-gradient(circle at 1px 1px, ${DOT} 1px, transparent 0)`,
        backgroundSize: "8px 8px",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        ...style,
      }}
    >
      {text}
    </div>
  );
}

export default ComicText;
