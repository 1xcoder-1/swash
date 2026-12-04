"use client";

import { useMemo, type CSSProperties } from "react";

/** Which way each letter turns. down is the original flip. */
export type FlipTextDirection = "down" | "up" | "left" | "right";

export type FlipTextProps = {
  text?: string;
  /** Length of one flip cycle, in seconds. */
  duration?: number;
  /** Wait before the cycle starts, in seconds. */
  delay?: number;
  /** Repeat for ever. */
  loop?: boolean;
  /** Text used to split the line into words. */
  separator?: string;
  /** Turn every letter at once instead of a stagger. */
  together?: boolean;
  /** Which way each letter turns. */
  direction?: FlipTextDirection;
  className?: string;
  style?: CSSProperties;
};

const KEYFRAME: Record<FlipTextDirection, string> = {
  down: "spaceui-flip-x-down",
  up: "spaceui-flip-x-up",
  left: "spaceui-flip-y-left",
  right: "spaceui-flip-y-right",
};

const FACE: Record<FlipTextDirection, string> = {
  down: "rotateX(-90deg) translateZ(0.6em)",
  up: "rotateX(90deg) translateZ(0.6em)",
  left: "rotateY(90deg) translateZ(0.6em)",
  right: "rotateY(-90deg) translateZ(0.6em)",
};

const CSS = `
.flip-text-char {
  color: inherit;
  -webkit-text-fill-color: transparent;
  vertical-align: middle;
  height: 1.2em;
  line-height: 1.2em;
  transform-style: preserve-3d;
  animation: var(--flip-keyframes) var(--flip-duration, 2.2s) var(--flip-delay, 0s) var(--flip-iteration, infinite) ease;
}
.flip-text-char::after,
.flip-text-char::before {
  color: inherit;
  -webkit-text-fill-color: currentColor;
  content: attr(data-char);
  backface-visibility: hidden;
  width: 100%;
  height: 100%;
  animation: spaceui-flip-fade var(--flip-duration, 2.2s) var(--flip-delay, 0s) var(--flip-iteration, infinite) ease;
  justify-content: center;
  align-items: center;
  display: flex;
  position: absolute;
  top: 50%;
  left: 50%;
}
.flip-text-char::after { transform: translate(-50%, -50%) translateZ(0.6em); }
.flip-text-char::before { opacity: 0; --opacity: 1; transform: translate(-50%, -50%) var(--flip-face); }
@keyframes spaceui-flip-x-down { 0% { transform: rotateX(0deg); } 25%, 100% { transform: rotateX(90deg); } }
@keyframes spaceui-flip-x-up { 0% { transform: rotateX(0deg); } 25%, 100% { transform: rotateX(-90deg); } }
@keyframes spaceui-flip-y-right { 0% { transform: rotateY(0deg); } 25%, 100% { transform: rotateY(90deg); } }
@keyframes spaceui-flip-y-left { 0% { transform: rotateY(0deg); } 25%, 100% { transform: rotateY(-90deg); } }
@keyframes spaceui-flip-fade { 0% { opacity: 1; } 30%, 100% { opacity: var(--opacity, 0); } }
`;

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Each letter is a small 3D box with two faces. The letter turns a quarter turn
 * on one edge, the second face comes up to take its place, and the turn repeats.
 * The start time follows a sine curve across the line, so the wave slows at the
 * middle instead of running at one speed.
 */
export function FlipText({
  text = "Flip text",
  duration = 2.2,
  delay = 0,
  loop = true,
  separator = " ",
  together = false,
  direction = "down",
  className,
  style,
}: FlipTextProps) {
  const words = useMemo(() => text.split(separator), [text, separator]);
  const letters = useMemo(() => words.map((word) => graphemes(word)), [words]);
  const total = letters.reduce((sum, word) => sum + word.length, 0);
  const offsets = useMemo(() => {
    const out: number[] = [];
    let sum = 0;
    for (const chars of letters) {
      out.push(sum);
      sum += chars.length;
    }
    return out;
  }, [letters]);

  return (
    <span
      className={`inline-block leading-none select-none ${className ?? ""}`.trim()}
      style={{ perspective: "1000px", ...style }}
    >
      <style>{CSS}</style>
      {words.map((word, wordIndex) => {
        const chars = letters[wordIndex];
        return (
          <span
            key={wordIndex}
            className="inline-block whitespace-nowrap"
            style={{ transformStyle: "preserve-3d" }}
          >
            {chars.map((char, charIndex) => {
              const index = offsets[wordIndex] + charIndex;
              const normalized = index / Math.max(1, total);
              const sine = Math.sin(normalized * (Math.PI / 2));
              const start = together ? delay : sine * (duration * 0.25) + delay;
              return (
                <span
                  key={charIndex}
                  className="flip-text-char relative inline-block"
                  data-char={char}
                  style={
                    {
                      "--flip-keyframes": KEYFRAME[direction],
                      "--flip-duration": `${duration}s`,
                      "--flip-delay": `${start}s`,
                      "--flip-iteration": loop ? "infinite" : "1",
                      "--flip-face": FACE[direction],
                      transformStyle: "preserve-3d",
                    } as CSSProperties
                  }
                >
                  {char}
                </span>
              );
            })}
            {wordIndex < words.length - 1 ? (
              <span className="inline-block">{separator === " " ? "\u00A0" : separator}</span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

export default FlipText;
