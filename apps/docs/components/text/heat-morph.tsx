"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { InlineIcon, spokenText, tokenizeLine } from "./icons";

type HeatDirection = "left" | "right" | "middle";

type HeatMorphProps = {
  text?: string;
  heat?: number;
  speed?: number;
  /** Which side of the word runs hottest. */
  direction?: HeatDirection;
  /** Heat the word up, or let it cool away. */
  mode?: "in" | "out";
  trigger?: "view" | "mount";
  className?: string;
  style?: CSSProperties;
};

/** Emoji keep their own colours, so they are not filled by the heat palette. */
const isEmoji = (ch: string) => {
  const c = ch.codePointAt(0) ?? 0;
  return (
    (c >= 0x1f000 && c <= 0x1faff) ||
    (c >= 0x2600 && c <= 0x27bf) ||
    (c >= 0x2b00 && c <= 0x2bff) ||
    c === 0xfe0f
  );
};

const GRADIENTS: Record<HeatDirection, string> = {
  left: "linear-gradient(90deg, #b81d13 0%, #ff5a1f 34%, #ffb347 66%, #fff3c4 100%)",
  right: "linear-gradient(90deg, #fff3c4 0%, #ffb347 34%, #ff5a1f 66%, #b81d13 100%)",
  middle:
    "radial-gradient(55% 130% at 50% 58%, #fff3c4 0%, #ffb347 36%, #ff5a1f 70%, #b81d13 100%)",
};

const GLOWS: Record<HeatDirection, string> = {
  left: "radial-gradient(55% 65% at 22% 55%, rgb(255 90 31 / 0.34), rgb(255 90 31 / 0.06) 55%, transparent 78%)",
  right: "radial-gradient(55% 65% at 78% 55%, rgb(255 90 31 / 0.34), rgb(255 90 31 / 0.06) 55%, transparent 78%)",
  middle:
    "radial-gradient(55% 65% at 50% 55%, rgb(255 90 31 / 0.34), rgb(255 90 31 / 0.06) 55%, transparent 78%)",
};

/**
 * A word seen through a thermal camera: a hot palette, a live heat field that
 * bends the letters, and a glow that runs hottest on the side you choose.
 */
export function HeatMorph({
  text = "Heat Morph",
  heat = 0.8,
  speed = 1,
  direction = "middle",
  mode = "in",
  trigger = "view",
  className,
  style,
}: HeatMorphProps) {
  const { ref, inView } = useInView<HTMLDivElement>(true);
  const reduced = useReducedMotion();
  const started = trigger === "mount" ? true : inView;
  const rawId = useId();
  const filterId = `heat-warp-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const items = useMemo(() => tokenizeLine(text), [text]);
  const rate = Math.max(0.2, speed);

  // The heat level. It always keeps the word readable, so a slow frame or a
  // hidden tab can never show a blank word.
  const [level, setLevel] = useState(mode === "out" ? 1 : 0.45);
  const raf = useRef(0);

  useEffect(() => {
    const from = mode === "out" ? 1 : 0.45;
    const to = mode === "out" ? 0.45 : 1;
    setLevel(from);
    if (!started) return;
    if (reduced) {
      setLevel(1);
      return;
    }
    if (typeof requestAnimationFrame !== "function") {
      setLevel(to);
      return;
    }

    const start = performance.now();
    const total = 1100 / rate;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / total);
      const eased = 1 - Math.pow(1 - t, 3);
      setLevel(from + (to - from) * eased);
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [started, reduced, mode, rate, text]);

  const p = reduced ? 1 : level;
  const warp = (6 + heat * 10) * (0.45 + 0.55 * p);
  const glowDrop = (10 + heat * 26) * (0.55 + 0.45 * p);

  return (
    <div
      ref={ref}
      aria-label={spokenText(text)}
      className={`relative isolate flex w-full items-center justify-center ${className ?? ""}`.trim()}
      style={style}
    >
      {reduced ? null : (
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.028" numOctaves="2" seed="7" result="noise">
              <animate
                attributeName="baseFrequency"
                dur={`${9 / rate}s`}
                values="0.012 0.028; 0.02 0.04; 0.012 0.028"
                repeatCount="indefinite"
              />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" in2="noise" scale={warp} xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}

      <div
        aria-hidden="true"
        className="absolute inset-[-20%_-10%] z-[-1] blur-[20px]"
        style={{ backgroundImage: GLOWS[direction], opacity: 0.5 + 0.5 * p }}
      />

      <div
        aria-hidden="true"
        className="bg-clip-text text-center font-extrabold leading-none tracking-[-0.03em] text-transparent"
        style={{
          backgroundImage: GRADIENTS[direction],
          filter: `${reduced ? "" : `url(#${filterId}) `}drop-shadow(0 0 ${glowDrop}px rgb(255 90 31 / ${0.25 + heat * 0.35}))`,
        }}
      >
        {items.map((item, i) =>
          item.kind === "icon" ? (
            <InlineIcon key={i} name={item.name} className="mx-[0.1em] text-[#ffe1b8]" />
          ) : (
            <span
              key={i}
              className="whitespace-pre"
              style={isEmoji(item.ch) ? { color: "#ffe1b8", WebkitTextFillColor: "#ffe1b8" } : undefined}
            >
              {item.ch}
            </span>
          ),
        )}
      </div>
    </div>
  );
}
