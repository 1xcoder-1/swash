"use client";

import { useCallback, useRef, type CSSProperties } from "react";

/** Which way the flap falls. up is the original cascade. */
export type CascadeDirection = "up" | "down" | "left" | "right";

/** Where the wave starts. */
export type CascadeFrom = "first" | "last" | "center";

type Axis = {
  rotate: "rotateX" | "rotateY";
  frontTo: number;
  echoFrom: number;
  shift: "x" | "y";
  frontShift: number;
  echoShift: number;
  frontOrigin: string;
  echoOrigin: string;
};

const AXES: Record<CascadeDirection, Axis> = {
  up: {
    rotate: "rotateX",
    frontTo: 90,
    echoFrom: -90,
    shift: "y",
    frontShift: -6,
    echoShift: 6,
    frontOrigin: "bottom center",
    echoOrigin: "top center",
  },
  down: {
    rotate: "rotateX",
    frontTo: -90,
    echoFrom: 90,
    shift: "y",
    frontShift: 6,
    echoShift: -6,
    frontOrigin: "top center",
    echoOrigin: "bottom center",
  },
  right: {
    rotate: "rotateY",
    frontTo: 90,
    echoFrom: -90,
    shift: "x",
    frontShift: -6,
    echoShift: 6,
    frontOrigin: "left center",
    echoOrigin: "right center",
  },
  left: {
    rotate: "rotateY",
    frontTo: -90,
    echoFrom: 90,
    shift: "x",
    frontShift: 6,
    echoShift: -6,
    frontOrigin: "right center",
    echoOrigin: "left center",
  },
};

export type LetterCascadeProps = {
  text?: string;
  /** Which way each letter flips. */
  direction?: CascadeDirection;
  /** Where the stagger wave starts. */
  staggerFrom?: CascadeFrom;
  /** Gap between letters, in ms. */
  stagger?: number;
  /** How hard the flip spring pulls. */
  stiffness?: number;
  /** How fast it settles; lower is bouncier. */
  damping?: number;
  /** Wait for a click instead of a hover. */
  triggerOnClick?: boolean;
  className?: string;
  letterClassName?: string;
  style?: CSSProperties;
};

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/** Sample a real spring from 0 to 1, so the move has the same overshoot as Motion. */
function springCurve(stiffness: number, damping: number, mass = 1, samples = 22) {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const wd = w0 * Math.sqrt(Math.max(0.0001, 1 - zeta * zeta));
  const settle = 4 / (Math.max(0.15, zeta) * w0);
  const frames: { offset: number; p: number }[] = [];
  for (let i = 0; i <= samples; i++) {
    const t = (settle * i) / samples;
    const p =
      zeta >= 1
        ? 1 - Math.exp(-w0 * t) * (1 + w0 * t)
        : 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
    frames.push({ offset: i / samples, p });
  }
  // Land exactly on the target so the instant reset is invisible.
  frames[frames.length - 1].p = 1;
  return { frames, duration: settle * 1000 };
}

const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const keep = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A split-flap cascade. Each letter shows a front face; on hover the front tips
 * back while a second face flips up from below to take its place, then both
 * reset at once so the next hover starts clean.
 */
export function LetterCascade({
  text = "Hover Me",
  direction = "up",
  staggerFrom = "first",
  stagger = 40,
  stiffness = 220,
  damping = 16,
  triggerOnClick = false,
  className,
  letterClassName,
  style,
}: LetterCascadeProps) {
  const root = useRef<HTMLSpanElement>(null);
  const blocked = useRef(false);
  const parts = graphemes(text);
  const axis = AXES[direction];

  const delayFor = useCallback(
    (index: number, total: number) => {
      if (staggerFrom === "last") return (total - 1 - index) * stagger;
      if (staggerFrom === "center") return Math.abs(index - (total - 1) / 2) * stagger;
      return index * stagger;
    },
    [staggerFrom, stagger],
  );

  const trigger = useCallback(() => {
    const el = root.current;
    if (!el || blocked.current || typeof el.animate !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    blocked.current = true;

    const fronts = Array.from(el.querySelectorAll<HTMLElement>(".cascade-front"));
    const echoes = Array.from(el.querySelectorAll<HTMLElement>(".cascade-echo"));
    if (!fronts.length) {
      blocked.current = false;
      return;
    }

    const { frames, duration } = springCurve(stiffness, damping);
    const total = fronts.length;

    const build = (
      fromRotate: number,
      toRotate: number,
      fromShift: number,
      toShift: number,
      fromOpacity: number,
      toOpacity: number,
      fromScale: number,
      toScale: number,
      fromBlur: number,
      toBlur: number,
    ) =>
      frames.map(({ offset, p }) => ({
        offset,
        transform: `${axis.rotate}(${lerp(fromRotate, toRotate, p).toFixed(2)}deg) translate${axis.shift.toUpperCase()}(${lerp(fromShift, toShift, p).toFixed(2)}px) scale(${lerp(fromScale, toScale, p).toFixed(3)})`,
        opacity: String(keep(lerp(fromOpacity, toOpacity, p))),
        filter: `blur(${Math.max(0, lerp(fromBlur, toBlur, p)).toFixed(2)}px)`,
      }));

    const frontFrames = build(0, axis.frontTo, 0, axis.frontShift, 1, 0, 1, 1, 0, 4);
    const echoFrames = build(axis.echoFrom, 0, axis.echoShift, 0, 0, 1, 0.8, 1, 4, 0);

    const running: Animation[] = [];
    fronts.forEach((node, i) => {
      running.push(
        node.animate(frontFrames, {
          duration,
          delay: delayFor(i, total),
          easing: "linear",
          fill: "forwards",
        }),
      );
    });
    echoes.forEach((node, i) => {
      running.push(
        node.animate(echoFrames, {
          duration,
          delay: delayFor(i, total),
          easing: "linear",
          fill: "forwards",
        }),
      );
    });

    Promise.all(running.map((anim) => anim.finished.catch(() => null))).then(() => {
      running.forEach((anim) => anim.cancel());
      blocked.current = false;
    });
  }, [axis, delayFor, stiffness, damping]);

  return (
    <span
      ref={root}
      aria-label={text}
      className={`inline-flex cursor-pointer items-center justify-center select-none ${className ?? ""}`.trim()}
      style={style}
      {...(triggerOnClick ? { onClick: trigger } : { onMouseEnter: trigger })}
    >
      {parts.map((letter, i) => (
        <span key={i} className="relative inline-flex whitespace-pre" style={{ perspective: "500px" }}>
          <span
            aria-hidden="true"
            className={`cascade-front inline-block ${letterClassName ?? ""}`.trim()}
            style={{
              transform: `${axis.rotate}(0deg)`,
              transformOrigin: axis.frontOrigin,
              backfaceVisibility: "hidden",
            }}
          >
            {letter}
          </span>
          <span
            aria-hidden="true"
            className={`cascade-echo absolute inset-0 inline-block ${letterClassName ?? ""}`.trim()}
            style={{
              transform: `${axis.rotate}(${axis.echoFrom}deg) translate${axis.shift.toUpperCase()}(${axis.echoShift}px) scale(0.8)`,
              opacity: 0,
              filter: "blur(4px)",
              transformOrigin: axis.echoOrigin,
              backfaceVisibility: "hidden",
            }}
          >
            {letter}
          </span>
        </span>
      ))}
    </span>
  );
}

export default LetterCascade;
