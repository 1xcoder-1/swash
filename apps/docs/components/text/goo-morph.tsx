"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "./use-in-view";

type GooMorphProps = {
  words?: string[];
  speed?: number;
  goo?: number;
  trigger?: "view" | "mount";
  className?: string;
};

const MORPH_MS = 800;

/**
 * Two words share one box. While they cross-fade, a blur plus a hard contrast
 * step joins their soft edges into one liquid outline. When the change ends
 * the filter lifts, so the resting word is sharp.
 */
export function GooMorph({
  words = ["Blend", "Merge", "Bloom"],
  speed = 1,
  goo = 6,
  trigger = "view",
  className,
}: GooMorphProps) {
  const { ref, inView } = useInView<HTMLSpanElement>(false);
  const started = trigger === "mount" ? true : inView;
  const [frame, setFrame] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const restTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!started || words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rate = Math.max(0.25, speed);
    const hold = Math.max(900, 2600 / rate);
    let cancelled = false;
    let timer = 0;
    const step = () => {
      if (cancelled) return;
      setFrame((n) => (n + 1) % words.length);
      setMorphing(true);
      window.clearTimeout(restTimer.current);
      restTimer.current = window.setTimeout(() => {
        if (!cancelled) setMorphing(false);
      }, MORPH_MS);
      timer = window.setTimeout(step, hold + MORPH_MS);
    };
    timer = window.setTimeout(step, hold);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(restTimer.current);
    };
  }, [started, words.length, speed]);

  return (
    <span ref={ref} className={`relative inline-grid place-items-center ${className ?? ""}`}>
      <span className="sr-only">{words[frame]}</span>
      <span
        aria-hidden="true"
        className="relative inline-grid"
        style={{
          filter: `blur(${morphing ? goo : 0}px) contrast(${morphing ? 18 : 1})`,
          transition: "filter 460ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {words.map((word, i) => {
          const active = i === frame;
          return (
            <span
              key={`${i}-${word}`}
              className="col-start-1 row-start-1 whitespace-nowrap transition-[opacity,transform] duration-[800ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[opacity,transform]"
              style={{
                opacity: active ? 1 : 0,
                transform: active ? "scale(1)" : "scale(0.9)",
              }}
            >
              {word}
            </span>
          );
        })}
      </span>
    </span>
  );
}
