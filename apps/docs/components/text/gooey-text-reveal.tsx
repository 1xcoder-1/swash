"use client";

import { useEffect, useRef, type CSSProperties } from "react";

const EASE = "cubic-bezier(0.215, 0.61, 0.355, 1)";

/** When the reveal plays. */
export type GooeyMode = "immediate" | "scroll";

/** A small drift the words take while they sharpen. */
export type GooeyFrom = "none" | "top" | "bottom" | "left" | "right";

export type GooeyTextRevealProps = {
  text?: string;
  /** Play at once, or when the block scrolls into view. */
  mode?: GooeyMode;
  /** Wait before the reveal, in seconds. */
  delay?: number;
  /** Length of one line's reveal, in seconds. */
  duration?: number;
  /** Gap between lines, in seconds. */
  stagger?: number;
  /** Start blur in em. */
  blurAmount?: number;
  /** Optional drift while the words sharpen; none is the plain blur. */
  from?: GooeyFrom;
  /** Run only once when the block enters view. */
  once?: boolean;
  className?: string;
  style?: CSSProperties;
};

const DRIFT: Record<GooeyFrom, { x: number; y: number }> = {
  none: { x: 0, y: 0 },
  top: { x: 0, y: -12 },
  bottom: { x: 0, y: 12 },
  left: { x: -12, y: 0 },
  right: { x: 12, y: 0 },
};

/**
 * The lines come out of a heavy blur one after another, so the paragraph
 * settles in reading order. A soft edge keeps each line liquid while it moves,
 * and words inside one line share the same start time.
 */
export function GooeyTextReveal({
  text = "Great design is how every detail feels alive.",
  mode = "immediate",
  delay = 0,
  duration = 1.5,
  stagger = 0.1,
  blurAmount = 0.35,
  from = "none",
  once = true,
  className,
  style,
}: GooeyTextRevealProps) {
  const ref = useRef<HTMLParagraphElement>(null);
  const played = useRef(false);
  const words = text.split(" ").filter(Boolean);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(el.querySelectorAll<HTMLElement>("[data-gooey-word]"));
    if (!nodes.length) return;

    // Which visual line each word sits on, measured from the real layout.
    const tops = new Map<number, number>();
    const lineOf = nodes.map((node) => {
      const top = Math.round(node.offsetTop);
      let line = tops.get(top);
      if (line === undefined) {
        line = tops.size;
        tops.set(top, line);
      }
      return line;
    });

    const drift = DRIFT[from];
    let animations: Animation[] = [];

    const play = () => {
      animations.forEach((anim) => anim.cancel());
      animations = nodes.map((node, i) =>
        node.animate(
          [
            {
              filter: `blur(${blurAmount}em)`,
              opacity: 0.35,
              transform: `translate(${drift.x}px, ${drift.y}px)`,
            },
            { filter: "blur(0em)", opacity: 1, transform: "translate(0px, 0px)" },
          ],
          {
            duration: duration * 1000,
            delay: delay * 1000 + lineOf[i] * stagger * 1000,
            easing: EASE,
            fill: "backwards",
          },
        ),
      );
    };

    if (mode === "immediate") {
      play();
      played.current = true;
      return () => animations.forEach((anim) => anim.cancel());
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (once && played.current) return;
          play();
          played.current = true;
          if (once) observer.disconnect();
        } else if (!once && played.current) {
          animations.forEach((anim) => anim.cancel());
          played.current = false;
        }
      },
      { rootMargin: "0px 0px -20% 0px" },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      animations.forEach((anim) => anim.cancel());
    };
  }, [mode, delay, duration, stagger, blurAmount, from, once, text]);

  return (
    <p
      ref={ref}
      aria-label={text}
      className={`relative m-0 ${className ?? ""}`.trim()}
      style={style}
    >
      {words.map((word, i) => (
        <span key={i}>
          <span data-gooey-word="" aria-hidden="true" className="inline-block">
            {word}
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

export default GooeyTextReveal;
