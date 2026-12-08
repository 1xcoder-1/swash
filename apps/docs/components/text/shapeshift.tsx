"use client";

import { createElement, useEffect, useMemo, useState, type CSSProperties, type ElementType } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { InlineIcon, spokenText, tokenizeLine } from "./icons";

type ShapeDirection = "forward" | "reverse" | "middle";

type ShapeshiftProps = {
  text?: string;
  as?: ElementType;
  speed?: number;
  stagger?: number;
  loop?: boolean;
  /** Where the shift starts: first letter, last letter, or the centre. */
  direction?: ShapeDirection;
  /** Land the letters in your font, or flicker the line away. */
  mode?: "in" | "out";
  trigger?: "view" | "mount";
  className?: string;
  style?: CSSProperties;
};

const FACES = [
  "var(--font-bodoni, Georgia, serif)",
  "var(--font-pixel, ui-monospace, monospace)",
  "var(--font-script, cursive)",
  "var(--font-condensed, Impact, sans-serif)",
  "var(--font-fraktur, serif)",
];

const STEPS = 6;
const STEP_MS = 95;

export function Shapeshift({
  text = "Shape Shift",
  as = "p",
  speed = 1,
  stagger = 0.05,
  loop = true,
  direction = "forward",
  mode = "in",
  trigger = "view",
  className,
  style,
}: ShapeshiftProps) {
  const { ref, inView } = useInView<HTMLElement>(true);
  const reduced = useReducedMotion();
  const started = trigger === "mount" ? true : inView;
  const rate = Math.max(0.1, speed);
  const items = useMemo(() => tokenizeLine(text), [text]);
  const [faces, setFaces] = useState<number[]>(() => items.map(() => -1));
  const [gone, setGone] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (!started || reduced) return;
    if (!items.length) return;

    let cancelled = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number) => ms / rate;
    const setFace = (index: number, value: number) => {
      if (cancelled) return;
      setFaces((prev) => {
        if (prev[index] === value) return prev;
        const next = [...prev];
        next[index] = value;
        return next;
      });
    };

    // The queue: from the start, from the end, or out from the centre.
    const middle = (items.length - 1) / 2;
    const order = items.map((_, i) => i);
    if (direction === "reverse") order.reverse();
    if (direction === "middle") order.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));

    setFaces(items.map(() => -1));
    setGone(false);

    // Out mode shows the line first, then takes the shapes and the line away.
    const lead = mode === "out" ? 900 : 0;

    order.forEach((index, rank) => {
      const base = at(lead + rank * stagger * 1000);
      for (let step = 0; step < STEPS; step += 1) {
        timers.push(setTimeout(() => setFace(index, step % FACES.length), base + at(step * STEP_MS)));
      }
      timers.push(setTimeout(() => setFace(index, -1), base + at(STEPS * STEP_MS)));
    });

    const lastAt = at(lead + (order.length - 1) * stagger * 1000 + STEPS * STEP_MS);

    if (mode === "out") {
      timers.push(setTimeout(() => setGone(true), lastAt + at(180)));
    }

    if (loop) {
      const rest = mode === "out" ? 1600 : 2400;
      timers.push(setTimeout(() => setRound((n) => n + 1), lastAt + at(rest)));
    }

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [started, reduced, items, speed, stagger, loop, direction, mode, rate, round]);

  return createElement(
    as,
    {
      ref,
      "aria-label": spokenText(text),
      className,
      style: {
        transition: "opacity 420ms ease",
        opacity: gone && !reduced ? 0 : 1,
        ...style,
      },
    },
    items.map((item, i) => {
      const face = faces[i];
      // A font change does nothing to an icon or a face, so they get a twist and
      // a swell in the same rhythm as the letters.
      const solid =
        item.kind === "icon" || (item.kind === "char" && /\p{Extended_Pictographic}/u.test(item.ch));
      const step = face >= 0 ? face : 0;
      return (
        <span
          key={i}
          aria-hidden="true"
          className="inline-block whitespace-pre"
          style={{
            fontFamily: face >= 0 ? FACES[face] : undefined,
            fontWeight: face >= 0 ? 700 : undefined,
            transform:
              solid && face >= 0
                ? `rotate(${(step % 5) * 6 - 12}deg) scale(${1 + (step % 3) * 0.08})`
                : undefined,
            transition: "transform 95ms ease-out",
          }}
        >
          {item.kind === "icon" ? <InlineIcon name={item.name} /> : item.ch === " " ? "\u00a0" : item.ch}
        </span>
      );
    }),
  );
}
