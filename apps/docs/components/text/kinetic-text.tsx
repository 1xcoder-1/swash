"use client";

import { useState, type CSSProperties, type ElementType } from "react";

/** Which side of the pointer feels the wave. */
export type KineticWave = "both" | "left" | "right";

export type KineticTextProps = {
  text?: string;
  as?: ElementType;
  /** The side the weight wave spreads to from the hovered letter. */
  direction?: KineticWave;
  /** Resting weight of every letter. */
  weight?: number;
  /** Weight of the hovered letter. */
  maxWeight?: number;
  className?: string;
  style?: CSSProperties;
};

const STROKE = "calc(1em * 125 / 6000)";
const PAD = "calc(1em / 12)";
const TRANSITION = "font-weight 0.4s, -webkit-text-stroke-color 0.4s, padding 0.4s";

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Letters that thicken under the pointer. The hovered letter gets the heaviest
 * weight and a stroke, its neighbours follow at 600 and 400, and all of it
 * settles back in 0.4s.
 */
export function KineticText({
  text = "Kinetic Text",
  as: Tag = "h1",
  direction = "both",
  weight = 300,
  maxWeight = 900,
  className,
  style,
}: KineticTextProps) {
  const [hovered, setHovered] = useState<number | null>(null);
  const letters = graphemes(text);

  const feels = (distance: number) => {
    if (direction === "both") return true;
    return direction === "left" ? distance < 0 : distance > 0;
  };

  return (
    <Tag
      className={`flex flex-wrap ${className ?? ""}`.trim()}
      style={{ fontVariationSettings: undefined, fontWeight: weight, ...style }}
      onPointerLeave={() => setHovered(null)}
    >
      {letters.map((letter, i) => {
        const distance = hovered === null ? null : i - hovered;
        const self = distance === 0;
        const near = distance !== null && feels(distance);
        const next = Math.abs(distance ?? 99) === 1 && near;
        const far = Math.abs(distance ?? 99) === 2 && near;
        const level = self ? maxWeight : next ? 600 : far ? 400 : weight;

        return (
          <span
            key={i}
            aria-hidden="true"
            onPointerEnter={() => setHovered(i)}
            style={{
              WebkitTextStrokeColor: self ? "currentcolor" : "transparent",
              WebkitTextStrokeWidth: self ? `calc(${STROKE} * 2)` : STROKE,
              display: "inline-block",
              fontWeight: level,
              paddingInline: self || next ? PAD : 0,
              transition: TRANSITION,
              whiteSpace: "pre",
            }}
          >
            {letter === " " ? "\u00A0" : letter}
          </span>
        );
      })}
      <span className="sr-only">{text}</span>
    </Tag>
  );
}

export default KineticText;
