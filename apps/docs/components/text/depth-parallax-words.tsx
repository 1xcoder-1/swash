"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const DURATION = 700;
const STEP = 70;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A phrase, or an array of words and icons. */
export type DepthWord = string | ReactNode[];

export type DepthFrom = "bottom" | "top" | "left" | "right";

const OFFSET: Record<DepthFrom, { x: number; y: number }> = {
  bottom: { x: 0, y: 18 },
  top: { x: 0, y: -18 },
  left: { x: -28, y: 0 },
  right: { x: 28, y: 0 },
};

export type DepthParallaxWordsProps = {
  text?: DepthWord;
  /** The side each word drifts up from. */
  from?: DepthFrom;
  /** Wait before the first word, in ms. */
  delay?: number;
  /** Gap between two words, in ms. */
  stagger?: number;
  /** Start size of each word, 0.92 is the default depth. */
  depth?: number;
  /** Play again after the last word. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

function wordsOf(text: DepthWord): ReactNode[] {
  return typeof text === "string" ? text.split(" ").filter(Boolean) : text;
}

/**
 * Words come forward in layers: each one starts a little small, low and blurred,
 * then settles to full size. Words and icons keep their own level, which reads
 * as depth.
 */
export function DepthParallaxWords({
  text = "Words with depth and calm",
  from = "bottom",
  delay = 0,
  stagger = STEP,
  depth = 0.92,
  loop = false,
  className,
  style,
}: DepthParallaxWordsProps) {
  const words = wordsOf(text);
  const ref = useRef<HTMLSpanElement>(null);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    if (!loop) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(
      () => setCycle((n) => n + 1),
      delay + Math.max(0, words.length - 1) * stagger + DURATION + 700,
    );
    return () => clearTimeout(id);
  }, [loop, cycle, delay, stagger, words.length]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const off = OFFSET[from];
    const anims = (Array.from(el.querySelectorAll("[data-depth-word]")) as HTMLElement[]).map(
      (node, i) =>
        node.animate(
          [
            {
              filter: "blur(3px)",
              opacity: 0,
              transform: `translate(${off.x}px, ${off.y}px) scale(${depth})`,
            },
            { filter: "blur(0px)", opacity: 1, transform: "translate(0px, 0px) scale(1)" },
          ],
          { duration: DURATION, delay: delay + i * stagger, easing: EASE, fill: "backwards" },
        ),
    );
    return () => anims.forEach((anim) => anim.cancel());
  }, [cycle, from, delay, stagger, depth, words.length]);

  return (
    <span ref={ref} aria-label={words.map((w) => (typeof w === "string" ? w : "")).join(" ")} className={className} style={style}>
      {words.map((word, i) => (
        <span key={i}>
          <span data-depth-word="" aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}>
            {word}
          </span>
          {i < words.length - 1 ? (
            <span aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}>
              {" "}
            </span>
          ) : null}
        </span>
      ))}
    </span>
  );
}

export default DepthParallaxWords;
