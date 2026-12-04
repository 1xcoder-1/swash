"use client";

import { createElement, type CSSProperties, type ElementType } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { InlineIcon, runsOf, spokenText, tokenizeLine } from "./icons";

type Direction = "top" | "bottom" | "left" | "right" | "middle" | "none";

type BlurRevealProps = {
  text?: string;
  as?: ElementType;
  by?: "word" | "letter";
  /** Where the pieces come from. */
  from?: Direction;
  /** Play the reveal in, or play the same move out. */
  mode?: "in" | "out";
  /** How far a piece travels, in em. */
  distance?: number;
  blur?: number;
  stagger?: number;
  duration?: number;
  delay?: number;
  trigger?: "view" | "mount";
  once?: boolean;
  className?: string;
  style?: CSSProperties;
};

const offsetFor = (from: Direction, distance: number) => {
  const away = `${distance}em`;
  if (from === "top") return `translateY(-${away})`;
  if (from === "bottom") return `translateY(${away})`;
  if (from === "left") return `translateX(-${away})`;
  if (from === "right") return `translateX(${away})`;
  if (from === "middle") return "scale(0.86)";
  return "none";
};

/**
 * Words, or letters, lift out of a blur one after the other. Each piece has its
 * own delay, so the line comes into focus like a slow breath.
 */
export function BlurReveal({
  text = "",
  as = "p",
  by = "word",
  from = "bottom",
  mode = "in",
  distance = 0.28,
  blur = 10,
  stagger = 0.045,
  duration = 0.7,
  delay = 0,
  trigger = "view",
  once = true,
  className,
  style,
}: BlurRevealProps) {
  const { ref, inView } = useInView<HTMLElement>(once);
  const reduced = useReducedMotion();
  const on = reduced || trigger === "mount" ? true : inView;
  const away = reduced ? false : mode === "out" ? on : !on;
  let index = 0;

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
              <span key={`${li}-${wi}`} aria-hidden="true">
                {pieces.map((piece, pi) => {
                  const i = index++;
                  return (
                    <span
                      key={pi}
                      className="inline-block whitespace-pre transition-[opacity,filter,transform] ease-[cubic-bezier(0.22,1,0.36,1)]"
                      style={{
                        transitionDelay: `${delay + i * stagger}s`,
                        transitionDuration: `${duration}s`,
                        transform: away ? offsetFor(from, distance) : "none",
                        filter: away ? `blur(${blur}px)` : "blur(0px)",
                        opacity: away ? 0 : 1,
                      }}
                    >
                      {piece.kind === "icon" ? <InlineIcon name={piece.name} /> : piece.value}
                    </span>
                  );
                })}
                {wi < words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </span>
      );
    }),
  );
}
