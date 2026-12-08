"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Axis = "up" | "down" | "left" | "right";
type Mode = "sequence" | "center" | "evenodd" | "random";

export type ShuffleProps = {
  text?: string;
  direction?: Axis;
  duration?: number;
  stagger?: number;
  animationMode?: Mode;
  loop?: boolean;
  glyphs?: string;
  trigger?: "visible" | "hover";
  className?: string;
  style?: CSSProperties;
};

const EASE = "cubic-bezier(0.215, 0.61, 0.355, 1)";
const PICK = "#@%&$*+=?!/\\<>";

/**
 * Every character rolls through a strip of scramble glyphs and lands on itself.
 * The characters start in a wave from the left, the center or at random.
 */
export function Shuffle({
  text = "Shuffle",
  direction = "right",
  duration = 0.35,
  stagger = 0.03,
  animationMode = "sequence",
  loop = false,
  glyphs = PICK,
  trigger = "visible",
  className,
  style,
}: ShuffleProps) {
  const root = useRef<HTMLParagraphElement>(null);
  const [run, setRun] = useState(0);
  const [glyphRows] = useState(() => PICK.split(""));
  const vertical = direction === "up" || direction === "down";
  const forward = direction === "right" || direction === "down";
  const chars = Array.from(text);

  useEffect(() => {
    const el = root.current;
    if (!el || trigger !== "visible") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRun((value) => value + 1);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [trigger]);

  useEffect(() => {
    if (!run || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-strip]") ?? []);
    const total = nodes.length;
    const offsetOf = (i: number) => {
      if (animationMode === "center") return Math.abs(i - (total - 1) / 2) * stagger;
      if (animationMode === "evenodd") {
        const half = Math.ceil(total / 2);
        return (i % 2 === 0 ? i / 2 : half + (i - 1) / 2) * stagger;
      }
      if (animationMode === "random") return Math.random() * stagger * total;
      return i * stagger;
    };

    const animations: Animation[] = [];
    const play = () => {
      animations.forEach((anim) => anim.cancel());
      animations.length = 0;
      nodes.forEach((node, i) => {
        const rows = Number(node.dataset.rows ?? 1);
        const step = Number(node.dataset.step ?? 1);
        const travel = (rows - 1) * step;
        const from = forward ? -travel : 0;
        const to = forward ? 0 : -travel;
        const keyframes: Keyframe[] = vertical
          ? [
              { transform: `translate3d(0, ${from}em, 0)` },
              { transform: `translate3d(0, ${to}em, 0)` },
            ]
          : [
              { transform: `translate3d(${from}em, 0, 0)` },
              { transform: `translate3d(${to}em, 0, 0)` },
            ];
        const anim = node.animate(keyframes, {
          duration: duration * 1000,
          delay: offsetOf(i) * 1000,
          easing: EASE,
          fill: "both",
          iterations: 1,
        });
        animations.push(anim);
      });
    };

    play();
    let again = 0;
    if (loop) {
      again = window.setInterval(play, (duration * 1000 + stagger * total * 1000) + 400);
    }
    return () => {
      window.clearInterval(again);
      animations.forEach((anim) => anim.cancel());
    };
  }, [run, duration, stagger, animationMode, loop, vertical, forward, trigger]);

  return (
    <p
      ref={root}
      onMouseEnter={() => {
        if (trigger === "hover") setRun((value) => value + 1);
      }}
      aria-label={text}
      className={`inline-block text-[clamp(1.5rem,6vw,3.2rem)] leading-none font-black uppercase ${className ?? ""}`.trim()}
      style={style}
    >
      {chars.map((char, i) => {
        if (char === " ") return <span key={`space-${i}`}> </span>;
        const rolls = 2 + (i % 2);
        const cells: string[] = [];
        for (let k = 0; k < rolls; k++) cells.push(glyphRows[(i * 7 + k * 3) % glyphRows.length] ?? ".");
        const ordered = forward ? [char, ...cells] : [...cells, char];
        const step = vertical ? 1.1 : 0.72;
        return (
          <span
            key={`${char}-${i}`}
            aria-hidden="true"
            className="inline-block overflow-hidden align-bottom"
            style={{ height: vertical ? `${step}em` : undefined, width: `${step}em`, lineHeight: `${step}em` }}
          >
            <span
              data-strip=""
              data-rows={ordered.length}
              data-step={step}
              className={vertical ? "flex flex-col" : "flex"}
              style={{ willChange: "transform" }}
            >
              {ordered.map((cell, k) => (
                <span
                  key={k}
                  className={`flex shrink-0 items-center justify-center ${k === ordered.length - 1 || (forward && k === 0) ? "" : "opacity-55"}`}
                  style={{ height: `${step}em`, width: `${step}em`, lineHeight: `${step}em` }}
                >
                  {cell}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </p>
  );
}

export default Shuffle;
