"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type TextMorphProps = {
  words?: string[];
  interval?: number;
  morphDuration?: number;
  className?: string;
  style?: CSSProperties;
};

/**
 * Fluid text morph. The resting word fades up out of focus while the next one
 * rises from below, so the change reads as one body of type, never a cut.
 */
export function TextMorph({
  words = ["IMAGINE", "REFINE", "RELEASE"],
  interval = 2600,
  morphDuration = 680,
  className,
  style,
}: TextMorphProps) {
  const list = words.length ? words : [""];
  const key = list.join("\u0000");
  const [index, setIndex] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setIndex(0);
  }, [key]);

  useEffect(() => {
    if (list.length < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    let cancelled = false;
    let next = 0;
    const cycle = () => {
      if (cancelled) return;
      next = (next + 1) % list.length;
      setIndex(next);
      timer.current = setTimeout(cycle, Math.max(600, interval));
    };
    timer.current = setTimeout(cycle, Math.max(600, interval));
    return () => {
      cancelled = true;
      if (timer.current) clearTimeout(timer.current);
    };
  }, [key, list.length, interval]);

  return (
    <div
      className={`relative inline-grid place-items-center leading-none ${className ?? ""}`.trim()}
      style={style}
    >
      <span className="sr-only">{list[index]}</span>
      <span aria-hidden="true" className="relative inline-grid">
        {list.map((word, i) => {
          const active = i === index;
          return (
            <span
              key={`${i}-${word}`}
              className="col-start-1 row-start-1 whitespace-nowrap transition-[opacity,filter,transform] ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                opacity: active ? 1 : 0,
                filter: active ? "blur(0px)" : "blur(10px)",
                transform: active ? "translateY(0) scale(1)" : "translateY(-0.18em) scale(0.985)",
                transitionDuration: `${morphDuration}ms`,
              }}
            >
              {word}
            </span>
          );
        })}
      </span>
    </div>
  );
}
