"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, type CSSProperties } from "react";

const MULBERRY32_INCREMENT = 0x6D_2B_79_F5;
const UINT32_DIVISOR = 4_294_967_296;

const DEFAULT_SEED = 1;
const DEFAULT_INTENSITY = 0.6;
const DEFAULT_ROTATION_MAX = 8;
const DEFAULT_STAGGER = 0.03;

const DEFAULT_FONTS = [
  "Georgia, 'Times New Roman', serif",
  "'Courier New', Courier, monospace",
  "Impact, 'Arial Narrow Bold', sans-serif",
  "'Brush Script MT', cursive",
  "Verdana, Geneva, sans-serif",
  "'Palatino Linotype', 'Book Antiqua', Palatino, serif",
];

const DEFAULT_PALETTE = ["#f7f1e3", "#fdf6e3", "#f1e4c3", "#e9dcc0", "#fbeee0", "#eee2cf"];
const SCRAP_TEXT_COLOR = "#1f1b16";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** How the scraps move: fly in, wobble in place, or stay still. */
export type RansomNoteAnimate = "assemble" | "jitter" | "none";

export type RansomNoteProps = {
  text?: string;
  /** How the scraps enter, or if they move at all. */
  animate?: RansomNoteAnimate;
  /** How wild the paper is, from 0 (subtle) to 1 (chaotic). */
  intensity?: number;
  /** Same seed and text give the same layout. */
  seed?: number;
  /** Max rotation of any scrap, in degrees. */
  rotation?: number;
  /** Gap between each scrap's move, in seconds. */
  stagger?: number;
  /** Font stacks used for the letters. */
  fonts?: string[];
  /** Paper colours for the scraps. */
  palette?: string[];
  className?: string;
  style?: CSSProperties;
};

type Scrap = {
  char: string;
  space: boolean;
  backgroundColor?: string;
  fontFamily: string;
  fontScale: number;
  rotation: number;
  skew: number;
  inX: number;
  inY: number;
  inRotation: number;
  jitterRotation: number;
  jitterDuration: number;
};

export function createSeededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + MULBERRY32_INCREMENT) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_DIVISOR;
  };
}

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

const inRange = (rand: () => number, min: number, max: number) => min + rand() * (max - min);
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Cut-out letters, each on its own paper scrap, in mixed fonts and angles. The
 * scraps can fly in, wobble in place, or hold still. Emoji join as scraps.
 */
export function RansomNote({
  text = "Ransom note",
  animate = "assemble",
  intensity = DEFAULT_INTENSITY,
  seed = DEFAULT_SEED,
  rotation = DEFAULT_ROTATION_MAX,
  stagger = DEFAULT_STAGGER,
  fonts = DEFAULT_FONTS,
  palette = DEFAULT_PALETTE,
  className,
  style,
}: RansomNoteProps) {
  const ref = useRef<HTMLDivElement>(null);
  const level = clamp(intensity, 0, 1);

  const scraps = useMemo<Scrap[]>(() => {
    const rand = createSeededRandom(seed);
    const fontStack = fonts.length ? fonts : DEFAULT_FONTS;
    const colorStack = palette.length ? palette : DEFAULT_PALETTE;

    return graphemes(text).map((char) => {
      const space = /\s/.test(char);
      const spread = 24 + 60 * level;
      return {
        char,
        space,
        backgroundColor: space ? undefined : colorStack[Math.floor(rand() * colorStack.length)],
        fontFamily: fontStack[Math.floor(rand() * fontStack.length)],
        fontScale: 0.85 + rand() * 0.5 * level,
        rotation: inRange(rand, -rotation, rotation) * level,
        skew: inRange(rand, -6, 6) * level,
        inX: inRange(rand, -spread, spread),
        inY: inRange(rand, -spread, spread),
        inRotation: inRange(rand, -30, 30) * level,
        jitterRotation: 1.5 + rand() * 2.5 * level,
        jitterDuration: 0.6 + rand() * 0.6,
      };
    });
  }, [text, seed, level, fonts, palette, rotation]);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function" || animate === "none") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(el.children) as HTMLElement[];
    const anims = nodes.map((node, i) => {
      const scrap = scraps[i];
      if (!scrap) return null;
      if (animate === "assemble") {
        return node.animate(
          [
            {
              opacity: 0,
              transform: `translate(${scrap.inX}px, ${scrap.inY}px) rotate(${scrap.rotation + scrap.inRotation}deg) skewX(${scrap.skew}deg)`,
            },
            {
              opacity: 1,
              transform: `translate(0px, 0px) rotate(${scrap.rotation}deg) skewX(${scrap.skew}deg)`,
            },
          ],
          {
            duration: 250,
            delay: i * stagger * 1000,
            easing: "cubic-bezier(0.34, 1.4, 0.64, 1)",
            fill: "backwards",
          },
        );
      }
      return node.animate(
        [
          { transform: `rotate(${scrap.rotation - scrap.jitterRotation}deg) skewX(${scrap.skew}deg)` },
          { transform: `rotate(${scrap.rotation + scrap.jitterRotation}deg) skewX(${scrap.skew}deg)` },
        ],
        {
          duration: scrap.jitterDuration * 1000,
          delay: i * stagger * 1000,
          easing: "cubic-bezier(0.645, 0.045, 0.355, 1)",
          iterations: Number.POSITIVE_INFINITY,
          direction: "alternate",
        },
      );
    });
    return () => anims.forEach((anim) => anim?.cancel());
  }, [scraps, animate, stagger]);

  return (
    <div className={`relative inline-block ${className ?? ""}`.trim()} style={style}>
      <span className="sr-only">{text}</span>
      <div ref={ref} aria-hidden="true" className="flex flex-wrap items-baseline leading-none">
        {scraps.map((scrap, i) => (
          <span
            key={i}
            className={`inline-block select-none whitespace-pre ${
              scrap.space ? "" : "rounded-sm px-1 py-0.5 shadow-sm ring-1 ring-black/10"
            }`.trim()}
            style={{
              backgroundColor: scrap.backgroundColor,
              color: scrap.space ? undefined : SCRAP_TEXT_COLOR,
              display: "inline-block",
              fontFamily: scrap.fontFamily,
              fontSize: `${scrap.fontScale}em`,
              transform: `rotate(${scrap.rotation}deg) skewX(${scrap.skew}deg)`,
              transformOrigin: "50% 50%",
              whiteSpace: "pre",
            }}
          >
            {scrap.char}
          </span>
        ))}
      </div>
    </div>
  );
}

export default RansomNote;
