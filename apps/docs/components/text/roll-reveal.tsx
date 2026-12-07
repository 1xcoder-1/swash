"use client";

import { createElement, type CSSProperties, type ElementType } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { InlineIcon, runsOf, spokenText, tokenizeLine } from "./icons";

type Direction = "top" | "bottom" | "left" | "right" | "middle";

type RollRevealProps = {
  text?: string;
  as?: ElementType;
  by?: "word" | "letter";
  /** The edge a piece rolls in from. */
  from?: Direction;
  /** Roll in, or roll back out. */
  mode?: "in" | "out";
  roll?: number;
  stagger?: number;
  duration?: number;
  delay?: number;
  trigger?: "view" | "mount";
  once?: boolean;
  className?: string;
  style?: CSSProperties;
};

const transformFor = (from: Direction, roll: number) => {
  if (from === "top") return `translateY(-105%) rotateX(${-roll}deg)`;
  if (from === "bottom") return `translateY(105%) rotateX(${roll}deg)`;
  if (from === "left") return `translateX(-105%) rotateY(${-roll}deg)`;
  if (from === "right") return `translateX(105%) rotateY(${roll}deg)`;
  return `scale(0.72) rotateX(${roll}deg)`;
};

/** The hinge sits on the edge the piece leaves from, so it turns like a page. */
const originFor = (from: Direction) => {
  if (from === "top") return "50% 0%";
  if (from === "left") return "0% 50%";
  if (from === "right") return "100% 50%";
  if (from === "middle") return "50% 55%";
  return "50% 100%";
};

/** Room above and below, so no ascender or descender gets cut at rest. */
const MASK =
  "my-[-0.1em] inline-block overflow-hidden py-[0.1em] align-bottom [perspective:900px]";

/**
 * Each piece rolls up from behind its own mask, a word or a letter at a time.
 * The line lands in reading order with a short hinge at the base.
 */
export function RollReveal({
  text = "",
  as = "p",
  by = "word",
  from = "bottom",
  mode = "in",
  roll = 35,
  stagger = 0.05,
  duration = 0.8,
  delay = 0,
  trigger = "view",
  once = true,
  className,
  style,
}: RollRevealProps) {
  const { ref, inView } = useInView<HTMLElement>(once);
  const reduced = useReducedMotion();
  const on = reduced || trigger === "mount" ? true : inView;
  const away = reduced ? false : mode === "out" ? on : !on;
  let index = 0;

  // A calm glide in, and a quicker lift away.
  const ease =
    mode === "out" ? "cubic-bezier(0.55,0,0.78,0.2)" : "cubic-bezier(0.16,1,0.3,1)";
  const fade = Math.min(duration * 0.7, 0.5);

  return createElement(
    as,
    { ref, "aria-label": spokenText(text), className: `block ${className ?? ""}`.trim(), style },
    text.split("\n").map((line, li) => {
      const words = line.split(" ");
      return (
        <span className="block" key={li}>
          {words.map((word, wi) => {
            const pieces =
              by === "letter"
                ? tokenizeLine(word).map((token) =>
                    token.kind === "char"
                      ? ({ kind: "text", value: token.ch } as const)
                      : ({ kind: "icon", name: token.name } as const),
                  )
                : runsOf(word);
            return (
              <span key={`${li}-${wi}`}>
                <span aria-hidden="true" className={MASK}>
                  {pieces.map((piece, pi) => {
                    const i = index++;
                    return (
                      <span
                        key={pi}
                        className="inline-block [backface-visibility:hidden]"
                        style={{
                          transform: away ? transformFor(from, roll) : "none",
                          transformOrigin: originFor(from),
                          opacity: away ? 0 : 1,
                          filter: away ? "blur(0.06em)" : "blur(0px)",
                          transition: `transform ${duration}s ${ease} ${delay + i * stagger}s, opacity ${fade}s ${ease} ${delay + i * stagger}s, filter ${fade}s ${ease} ${delay + i * stagger}s`,
                          willChange: "transform, opacity, filter",
                        }}
                      >
                        {piece.kind === "icon" ? <InlineIcon name={piece.name} /> : piece.value}
                      </span>
                    );
                  })}
                </span>
                {wi < words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      );
    }),
  );
}
