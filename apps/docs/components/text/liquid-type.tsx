"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useInView } from "./use-in-view";

type LiquidTypeProps = {
  words?: string[];
  speed?: number;
  intensity?: number;
  trigger?: "view" | "mount";
  className?: string;
};

export function LiquidType({
  words = ["Liquid", "Molten", "Fluid", "Viscous"],
  speed = 1,
  intensity = 14,
  trigger = "view",
  className,
}: LiquidTypeProps) {
  const { ref, inView } = useInView<HTMLDivElement>(false);
  const started = trigger === "mount" ? true : inView;
  const id = `swash-liquid-${useId().replace(/:/g, "")}`;
  const list = words.length ? words : [""];
  const wordsKey = list.join("\u0000");
  const listRef = useRef(list);
  listRef.current = list;
  const warpRef = useRef<SVGFEDisplacementMapElement | null>(null);

  const [index, setIndex] = useState(0);
  const [from, setFrom] = useState<number | null>(null);
  const [melt, setMelt] = useState(false);
  const indexRef = useRef(0);

  useEffect(() => {
    indexRef.current = 0;
    setIndex(0);
    setFrom(null);
    setMelt(false);
  }, [wordsKey]);

  useEffect(() => {
    if (!started) return;
    if (listRef.current.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rate = Math.max(0.25, speed);
    const hold = 2600 / rate;
    const morph = 800 / rate;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let warpRaf = 0;

    const runWarp = () => {
      cancelAnimationFrame(warpRaf);
      const start = performance.now();
      const animate = (now: number) => {
        if (cancelled) return;
        const p = Math.min(1, (now - start) / morph);
        const bell = Math.sin(p * Math.PI);
        warpRef.current?.setAttribute("scale", (intensity * (1 + 1.1 * bell)).toFixed(2));
        if (p < 1) warpRaf = requestAnimationFrame(animate);
      };
      warpRaf = requestAnimationFrame(animate);
    };

    const cycle = () => {
      if (cancelled) return;
      const items = listRef.current;
      const current = indexRef.current;
      const next = (current + 1) % items.length;
      indexRef.current = next;
      setFrom(current);
      setIndex(next);
      setMelt(true);
      runWarp();
      timer = setTimeout(() => {
        if (cancelled) return;
        setMelt(false);
        setFrom(null);
        timer = setTimeout(cycle, hold);
      }, morph);
    };

    timer = setTimeout(cycle, hold);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      cancelAnimationFrame(warpRaf);
    };
  }, [started, wordsKey, speed, intensity]);

  const morphMs = Math.round(800 / Math.max(0.25, speed));

  return (
    <div ref={ref} className={`relative inline-block ${className ?? ""}`.trim()}>
      <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
        <defs>
          <filter id={id} x="-25%" y="-40%" width="150%" height="180%">
            <feTurbulence type="fractalNoise" baseFrequency="0.014 0.028" numOctaves={2} seed={7} result="noise">
              <animate
                attributeName="baseFrequency"
                dur={`${6 / Math.max(0.25, speed)}s`}
                values="0.012 0.026;0.022 0.05;0.012 0.026"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap
              ref={warpRef}
              in="SourceGraphic"
              in2="noise"
              scale={intensity}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <span
        className="relative inline-grid place-items-center whitespace-nowrap will-change-transform"
        style={{
          letterSpacing: "-0.015em",
          filter: `url(#${id})`,
          animation: melt ? `liquid-stretch ${morphMs}ms ease-in-out` : undefined,
        }}
      >
        {list.map((word, i) => (
          <span key={`w-${i}`} aria-hidden="true" className="invisible [grid-area:1/1]">
            {word || "\u00a0"}
          </span>
        ))}

        {from !== null && from !== index ? (
          <span
            key={`from-${from}`}
            aria-hidden="true"
            className="[grid-area:1/1]"
            style={{ animation: `liquid-out ${morphMs}ms ease-in-out forwards` }}
          >
            {list[from] || "\u00a0"}
          </span>
        ) : null}

        <span
          key={`to-${index}`}
          aria-hidden="true"
          className="[grid-area:1/1]"
          style={melt ? { animation: `liquid-in ${morphMs}ms ease-in-out forwards` } : undefined}
        >
          {list[index] || "\u00a0"}
        </span>

        <span className="sr-only">{list[index]}</span>
      </span>
    </div>
  );
}
