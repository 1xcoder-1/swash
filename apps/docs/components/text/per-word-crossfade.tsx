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
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A phrase, or an array of words and icons. */
export type CrossfadeWord = string | ReactNode[];

export type CrossfadeFrom = "bottom" | "top" | "left" | "right" | "none";

const OFFSET: Record<CrossfadeFrom, { x: number; y: number }> = {
  bottom: { x: 0, y: 8 },
  top: { x: 0, y: -8 },
  left: { x: -16, y: 0 },
  right: { x: 16, y: 0 },
  none: { x: 0, y: 0 },
};

export type PerWordCrossfadeProps = {
  text?: CrossfadeWord;
  /** The side each word drifts in from; none is a pure fade. */
  from?: CrossfadeFrom;
  /** Wait before the first word, in ms. */
  delay?: number;
  /** Gap between two words, in ms. */
  stagger?: number;
  /** Play again after the last word. */
  loop?: boolean;
  className?: string;
  style?: CSSProperties;
};

function wordsOf(text: CrossfadeWord): ReactNode[] {
  return typeof text === "string" ? text.split(" ").filter(Boolean) : text;
}

/**
 * A calm keynote fade. Each word fades in with a small drift, one after the
 * next, so the sentence arrives without any sharp move. Emoji and icons take
 * part in the same rhythm.
 */
export function PerWordCrossfade({
  text = "Every word arrives with calm",
  from = "bottom",
  delay = 0,
  stagger = STEP,
  loop = false,
  className,
  style,
}: PerWordCrossfadeProps) {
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
    const anims = (Array.from(el.querySelectorAll("[data-crossfade-word]")) as HTMLElement[]).map(
      (node, i) =>
        node.animate(
          [
            { opacity: 0, transform: `translate(${off.x}px, ${off.y}px)` },
            { opacity: 1, transform: "translate(0px, 0px)" },
          ],
          { duration: DURATION, delay: delay + i * stagger, easing: EASE, fill: "backwards" },
        ),
    );
    return () => anims.forEach((anim) => anim.cancel());
  }, [cycle, from, delay, stagger, words.length]);

  return (
    <span ref={ref} aria-label={words.map((w) => (typeof w === "string" ? w : "")).join(" ")} className={className} style={style}>
      {words.map((word, i) => (
        <span key={i} style={{ display: "inline-block" }}>
          <span data-crossfade-word="" aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}>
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

export default PerWordCrossfade;
