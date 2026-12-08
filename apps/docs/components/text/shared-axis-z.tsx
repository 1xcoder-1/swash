"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

const ENTER_MS = 520;
const EXIT_MS = 360;
const ENTER_EASE = "cubic-bezier(0.2, 0, 0, 1)";
const EXIT_EASE = "cubic-bezier(0.4, 0, 1, 1)";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A phrase, or an array of words and icons. */
export type SharedAxisPhrase = string | ReactNode[];

/** "in" grows toward the viewer, "out" pulls away from it. */
export type SharedAxisMotion = "in" | "out";

export type SharedAxisZProps = {
  phrases?: SharedAxisPhrase[];
  /** Time a phrase rests before it leaves, in ms. */
  interval?: number;
  /** Depth direction of the swap. */
  motion?: SharedAxisMotion;
  className?: string;
  style?: CSSProperties;
};

const frames = (motion: SharedAxisMotion) =>
  motion === "out"
    ? {
        enterFrom: "translateZ(0) scale(1.08)",
        exitTo: "translateZ(0) scale(0.94)",
      }
    : {
        enterFrom: "translateZ(0) scale(0.9)",
        exitTo: "translateZ(0) scale(1.06)",
      };

/**
 * A phrase change on the depth axis, like Material's shared axis Z: the old
 * phrase moves toward the reader and fades, the new one grows into place with a
 * soft blur. Emoji and icons take part in the same move.
 */
export function SharedAxisZ({
  phrases = ["Make it simple", "Make it useful", "Make it yours"],
  interval = 2500,
  motion = "in",
  className,
  style,
}: SharedAxisZProps) {
  const list = phrases.length ? phrases : [""];
  const ref = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"in" | "out">("in");

  useEffect(() => {
    const id = setTimeout(() => setPhase("out"), interval);
    return () => clearTimeout(id);
  }, [interval, index]);

  useEffect(() => {
    if (phase !== "out") return;
    const id = setTimeout(() => {
      setIndex((n) => (n + 1) % list.length);
      setPhase("in");
    }, EXIT_MS);
    return () => clearTimeout(id);
  }, [phase, list.length]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { enterFrom, exitTo } = frames(motion);
    const anim =
      phase === "out"
        ? el.animate(
            [
              { filter: "blur(0px)", opacity: 1, transform: "translateZ(0) scale(1)" },
              { filter: "blur(1px)", opacity: 0, transform: exitTo },
            ],
            { duration: EXIT_MS, easing: EXIT_EASE, fill: "forwards" },
          )
        : el.animate(
            [
              { filter: "blur(2px)", opacity: 0, transform: enterFrom },
              { filter: "blur(0px)", opacity: 1, transform: "translateZ(0) scale(1)" },
            ],
            { duration: ENTER_MS, easing: ENTER_EASE, fill: "backwards" },
          );
    return () => anim.cancel();
  }, [index, phase, motion]);

  return (
    <span
      aria-live="polite"
      className={`relative inline-block overflow-hidden ${className ?? ""}`.trim()}
      style={style}
    >
      <span style={{ display: "inline-block" }}>
        <span ref={ref} style={{ display: "inline-block" }} key={index}>
          {typeof list[index] === "string"
            ? list[index]
            : (list[index] as ReactNode[]).map((part, i) => <span key={i}>{i ? " " : null}{part}</span>)}
        </span>
      </span>
    </span>
  );
}

export default SharedAxisZ;
