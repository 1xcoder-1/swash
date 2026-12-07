"use client";

import { createElement, useEffect, useMemo, useRef, useState, type CSSProperties, type ElementType } from "react";
import { Check, Circle, X } from "lucide-react";
import { useInView, useReducedMotion } from "./use-in-view";
import { ICON_TOKENS, InlineIcon, type IconName } from "./icons";

type Direction = "forward" | "reverse" | "middle";

type ResolveProps = {
  text?: string;
  as?: ElementType;
  speed?: number;
  blur?: number;
  spread?: number;
  haze?: number;
  /** Which end of the line comes into focus first. */
  direction?: Direction;
  /** Bring the words into focus, or take them back out. */
  mode?: "in" | "out";
  trigger?: "view" | "mount";
  delay?: number;
  once?: boolean;
  className?: string;
  style?: CSSProperties;
  onComplete?: () => void;
};

type Token =
  | { kind: "word"; value: string; pause: number }
  | { kind: "mark"; value: "check" | "cross" | "dot" }
  | { kind: "icon"; value: IconName }
  | { kind: "break" };

const MARKS: Record<string, "check" | "cross" | "dot"> = {
  "{check}": "check",
  "{cross}": "cross",
  "{dot}": "dot",
};

function tokenize(text: string): Token[] {
  const out: Token[] = [];
  const lines = text.split("\n");
  lines.forEach((line, li) => {
    if (li > 0) out.push({ kind: "break" });
    for (const part of line.split(/(\s+)/)) {
      if (!part || /^\s+$/.test(part)) continue;
      const mark = MARKS[part];
      if (mark) {
        out.push({ kind: "mark", value: mark });
        continue;
      }
      const icon = ICON_TOKENS[part];
      if (icon) {
        out.push({ kind: "icon", value: icon });
        continue;
      }
      let pause = 0;
      if (/[.!?]$/.test(part)) pause = 5;
      else if (/[,;:]$/.test(part)) pause = 2;
      out.push({ kind: "word", value: part, pause });
    }
  });
  return out;
}

function Mark({ kind, on, out }: { kind: "check" | "cross" | "dot"; on: boolean; out: boolean }) {
  const color = kind === "check" ? "#22a06b" : kind === "cross" ? "#e5484d" : "#e8a33d";
  return (
    <span
      aria-label={kind === "check" ? "passed" : kind === "cross" ? "failed" : "note"}
      style={{ color }}
      className={`mx-[0.14em] inline-flex h-[1.05em] w-[1.05em] items-center justify-center align-[-0.16em] transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
        on ? "scale-100 opacity-100" : out ? "scale-[0.85] opacity-0" : "scale-[0.85] opacity-[0.32]"
      }`}
    >
      {kind === "check" ? (
        <Check className="size-full" strokeWidth={2.6} />
      ) : kind === "cross" ? (
        <X className="size-full" strokeWidth={2.6} />
      ) : (
        <Circle className="size-full" strokeWidth={3} />
      )}
    </span>
  );
}

/**
 * A line of words that sharpens from a soft haze, one word at a time, in the
 * order you choose. Stands in as a calm "the system is thinking" line.
 */
export function Resolve({
  text = "",
  as = "p",
  speed = 10,
  blur = 8,
  spread = 6,
  haze = 0.32,
  direction = "forward",
  mode = "in",
  trigger = "view",
  delay = 0,
  once = true,
  className,
  style,
  onComplete,
}: ResolveProps) {
  const { ref, inView } = useInView<HTMLElement>(once);
  const reduced = useReducedMotion();
  const tokens = useMemo(() => tokenize(text), [text]);
  const total = useMemo(() => tokens.filter((token) => token.kind !== "break").length, [tokens]);
  const [front, setFront] = useState(0);
  const started = trigger === "mount" ? true : inView;
  const complete = useRef(onComplete);
  complete.current = onComplete;

  // Each word gets its place in the queue: from the start, the end, or the middle.
  const ranks = useMemo(() => {
    const map = new Map<number, number>();
    const positions = tokens.map((token, i) => (token.kind === "break" ? -1 : i)).filter((i) => i >= 0);
    const middle = (positions.length - 1) / 2;
    const sorted = [...positions].sort((a, b) => {
      if (direction === "reverse") return positions.indexOf(b) - positions.indexOf(a);
      if (direction === "middle") {
        return Math.abs(positions.indexOf(a) - middle) - Math.abs(positions.indexOf(b) - middle);
      }
      return positions.indexOf(a) - positions.indexOf(b);
    });
    sorted.forEach((tokenIndex, rank) => map.set(tokenIndex, rank));
    return map;
  }, [tokens, direction]);

  // The wait after each step belongs to the word that just changed, so every
  // word moves at the same speed, wherever it sits in the queue.
  const pauseByRank = useMemo(() => {
    const list: number[] = [];
    tokens.forEach((token, i) => {
      const rank = ranks.get(i);
      if (rank === undefined) return;
      list[rank] = token.kind === "word" ? token.pause : token.kind === "mark" || token.kind === "icon" ? 2 : 0;
    });
    return list;
  }, [tokens, ranks]);

  useEffect(() => {
    // Every change of text or option starts from the first frame, so no word is
    // ever left half way.
    setFront(0);
    if (reduced) {
      setFront(mode === "out" ? 0 : total);
      complete.current?.();
      return;
    }
    if (!started || total === 0) return;

    // The clock for each step is fixed up front. A slow frame then catches up
    // to where it should be instead of stretching the run, so every word keeps
    // the same pace and the last word always arrives.
    const perWord = 1000 / Math.max(1, speed);
    const marks: number[] = [];
    let clock = delay * 1000;
    for (let k = 0; k < total; k++) {
      marks.push(clock);
      clock += perWord * (1 + (pauseByRank[k] ?? 0));
    }

    const startAt = performance.now();
    let finished = false;

    const read = () => {
      const elapsed = performance.now() - startAt;
      let done = 0;
      while (done < total && marks[done] <= elapsed) done += 1;
      // Out needs one more push past the last word, or the words at the end of
      // the line never get far enough to clear.
      setFront(mode === "out" && done >= total ? total + Math.max(1, spread) : done);
      if (done >= total && !finished) {
        finished = true;
        complete.current?.();
      }
    };

    read();
    const ticker = window.setInterval(read, 40);
    return () => window.clearInterval(ticker);
  }, [started, reduced, total, speed, delay, mode, direction, pauseByRank, spread]);

  return createElement(
    as,
    { ref, className, style },
    tokens.map((token, i) => {
      if (token.kind === "break") return <br key={i} />;
      const rank = ranks.get(i) ?? 0;
      // In, the front sweeps forward and each word sharpens as it passes.
      // Out, the same front sweeps forward and each word softens after it passes.
      const distance = mode === "out" ? rank - front : front - rank;
      const ahead = Math.max(0, -distance);
      const softness = Math.min(1, ahead / Math.max(1, spread));
      const wordBlur = distance >= 0 ? 0 : blur * softness;
      // Out goes all the way to nothing, so the line can clear itself.
      const opacity =
        distance >= 0 ? 1 : mode === "out" ? Math.max(0, 1 - softness) : Math.max(haze, 1 - softness);

      if (token.kind === "mark") {
        return <Mark key={i} kind={token.value} on={distance >= 0} out={mode === "out"} />;
      }

      if (token.kind === "icon") {
        return (
          <span
            key={i}
            className={`inline-flex align-[-0.16em] transition-[transform,opacity] duration-[400ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
              distance >= 0
                ? "scale-100 opacity-100"
                : mode === "out"
                  ? "scale-[0.9] opacity-0"
                  : "scale-[0.9] opacity-[0.32]"
            }`}
          >
            <InlineIcon name={token.value} />
          </span>
        );
      }

      return (
        <span key={i}>
          <span
            className="transition-[filter,opacity] duration-[450ms] ease-out"
            style={{ filter: `blur(${wordBlur}px)`, opacity }}
          >
            {token.value}
          </span>
          {i < tokens.length - 1 ? " " : ""}
        </span>
      );
    }),
  );
}
