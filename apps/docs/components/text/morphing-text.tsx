"use client";

import { useCallback, useEffect, useId, useRef, type CSSProperties } from "react";

const MORPH_TIME = 1.5;
const COOLDOWN_TIME = 0.5;

/** A side the two texts drift toward while they swap. */
export type MorphFrom = "none" | "left" | "right" | "top" | "bottom";

const DRIFT: Record<MorphFrom, { x: number; y: number }> = {
  none: { x: 0, y: 0 },
  left: { x: -18, y: 0 },
  right: { x: 18, y: 0 },
  top: { x: 0, y: -14 },
  bottom: { x: 0, y: 14 },
};

export type MorphingTextProps = {
  texts?: string[];
  /** An optional drift between the two texts; none keeps the pure blur swap. */
  from?: MorphFrom;
  /** Multiplier for the morph and hold times. */
  speed?: number;
  className?: string;
  style?: CSSProperties;
};

function useMorphingText(texts: string[], from: MorphFrom, speed: number) {
  const textIndexRef = useRef(0);
  const morphRef = useRef(0);
  const cooldownRef = useRef(0);
  const timeRef = useRef(new Date());
  const text1Ref = useRef<HTMLSpanElement>(null);
  const text2Ref = useRef<HTMLSpanElement>(null);
  const morphTime = MORPH_TIME / Math.max(0.2, speed);
  const cooldownTime = COOLDOWN_TIME / Math.max(0.2, speed);
  const drift = DRIFT[from];

  const setStyles = useCallback(
    (fraction: number) => {
      const current1 = text1Ref.current;
      const current2 = text2Ref.current;
      if (!current1 || !current2) return;

      current2.style.filter = `blur(${Math.min(8 / fraction - 8, 100)}px)`;
      current2.style.opacity = `${Math.pow(fraction, 0.4) * 100}%`;
      current2.style.transform = `translate(${drift.x * (1 - fraction)}px, ${drift.y * (1 - fraction)}px)`;

      const inverted = 1 - fraction;
      current1.style.filter = `blur(${Math.min(8 / inverted - 8, 100)}px)`;
      current1.style.opacity = `${Math.pow(inverted, 0.4) * 100}%`;
      current1.style.transform = `translate(${drift.x * fraction}px, ${drift.y * fraction}px)`;

      current1.textContent = texts[textIndexRef.current % texts.length];
      current2.textContent = texts[(textIndexRef.current + 1) % texts.length];
    },
    [texts, drift.x, drift.y],
  );

  const doMorph = useCallback(() => {
    morphRef.current -= cooldownRef.current;
    cooldownRef.current = 0;

    let fraction = morphRef.current / morphTime;
    if (fraction > 1) {
      cooldownRef.current = cooldownTime;
      fraction = 1;
    }

    setStyles(fraction);
    if (fraction === 1) textIndexRef.current++;
  }, [setStyles, morphTime, cooldownTime]);

  const doCooldown = useCallback(() => {
    morphRef.current = 0;
    const current1 = text1Ref.current;
    const current2 = text2Ref.current;
    if (!current1 || !current2) return;
    current2.style.filter = "none";
    current2.style.opacity = "100%";
    current2.style.transform = "none";
    current1.style.filter = "none";
    current1.style.opacity = "0%";
    current1.style.transform = "none";
  }, []);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      frame = requestAnimationFrame(tick);
      const now = new Date();
      const dt = (now.getTime() - timeRef.current.getTime()) / 1000;
      timeRef.current = now;
      cooldownRef.current -= dt;
      if (cooldownRef.current <= 0) doMorph();
      else doCooldown();
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (text1Ref.current) text1Ref.current.textContent = texts[0];
      if (text1Ref.current) {
        text1Ref.current.style.opacity = "100%";
        text1Ref.current.style.filter = "none";
      }
      return;
    }
    tick();
    return () => cancelAnimationFrame(frame);
  }, [doMorph, doCooldown, texts]);

  return { text1Ref, text2Ref };
}

/**
 * Two lines of type that melt into each other. A blur goes up as one fades and
 * down as the next appears, and an SVG threshold filter cuts the soft edge into
 * a hard one, so the letters look drawn rather than smeared.
 */
export function MorphingText({
  texts = ["Design", "Motion", "Magic"],
  from = "none",
  speed = 1,
  className,
  style,
}: MorphingTextProps) {
  const list = texts.length ? texts : [""];
  const { text1Ref, text2Ref } = useMorphingText(list, from, speed);
  // A unique filter id per instance, so two of these on one page both work.
  const filterId = `morph-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  return (
    <div
      className={`relative mx-auto h-16 w-full max-w-3xl text-center font-sans text-[40pt] leading-none font-bold md:h-24 lg:text-[6rem] ${className ?? ""}`.trim()}
      style={{ WebkitFilter: `url(#${filterId}) blur(0.6px)`, filter: `url(#${filterId}) blur(0.6px)`, ...style }}
    >
      <span className="absolute inset-x-0 top-0 m-auto inline-block w-full" ref={text1Ref} />
      <span className="absolute inset-x-0 top-0 m-auto inline-block w-full" ref={text2Ref} />
      <svg aria-hidden="true" className="fixed h-0 w-0" preserveAspectRatio="xMidYMid slice">
        <defs>
          <filter id={filterId}>
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="1 0 0 0 0
                      0 1 0 0 0
                      0 0 1 0 0
                      0 0 0 255 -140"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
}

export default MorphingText;
