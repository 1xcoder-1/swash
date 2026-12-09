"use client";

import { memo, useCallback, useMemo, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/** The axis each letter turns around. */
export type FlipDirection = "top" | "right" | "bottom" | "left";

const ROTATION: Record<FlipDirection, string> = {
  top: "rotateX(90deg)",
  right: "rotateY(90deg)",
  bottom: "rotateX(-90deg)",
  left: "rotateY(-90deg)",
};

const SECOND_FACE: Record<FlipDirection, string> = {
  top: "rotateX(-90deg) translateZ(0.5lh)",
  right:
    "rotateY(90deg) translateX(50%) rotateY(-90deg) translateX(-50%) rotateY(-90deg) translateX(50%)",
  bottom: "rotateX(90deg) translateZ(0.5lh)",
  left: "rotateY(90deg) translateX(50%) rotateY(-90deg) translateX(50%) rotateY(-90deg) translateX(50%)",
};

const FRONT_FACE: Record<FlipDirection, string> = {
  top: "translateZ(0.5lh)",
  bottom: "translateZ(0.5lh)",
  left: "rotateY(90deg) translateX(50%) rotateY(-90deg)",
  right: "rotateY(-90deg) translateX(50%) rotateY(90deg)",
};

const CONTAINER: Record<FlipDirection, string> = {
  top: "translateZ(-0.5lh)",
  bottom: "translateZ(-0.5lh)",
  left: "rotateY(90deg) translateX(50%) rotateY(-90deg)",
  right: "rotateY(90deg) translateX(50%) rotateY(-90deg)",
};

const EASE = "cubic-bezier(0.34, 1.28, 0.64, 1)";
const FLIP_MS = 520;

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("en", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

function textOf(children: ReactNode): string {
  if (children == null || typeof children === "boolean") return "";
  if (typeof children === "string" || typeof children === "number") return String(children);
  if (Array.isArray(children)) return children.map(textOf).join("");
  return "";
}

export type Text3DFlipProps = {
  text?: string;
  as?: ElementType;
  /** The axis each letter turns around on hover. */
  direction?: FlipDirection;
  /** Gap between two letters, in ms. */
  stagger?: number;
  className?: string;
  textClassName?: string;
  flipTextClassName?: string;
  style?: CSSProperties;
};

type CharBoxProps = {
  char: string;
  direction: FlipDirection;
  textClassName?: string;
  flipTextClassName?: string;
};

const CharBox = memo(({ char, direction, textClassName, flipTextClassName }: CharBoxProps) => (
  <span
    className="text-3d-flip-char inline transform-3d"
    style={{ transform: CONTAINER[direction] }}
  >
    <span
      className={`relative h-[1lh] backface-hidden ${textClassName ?? ""}`.trim()}
      style={{ transform: FRONT_FACE[direction] }}
    >
      {char}
    </span>
    <span
      className={`absolute top-0 left-0 h-[1lh] backface-hidden ${flipTextClassName ?? ""}`.trim()}
      style={{ transform: SECOND_FACE[direction] }}
    >
      {char}
    </span>
  </span>
));

CharBox.displayName = "CharBox";

/**
 * A letter with two faces on one edge. On hover each letter turns a quarter
 * turn around the chosen axis, one after another, then snaps back so the next
 * hover starts clean.
 */
export function Text3DFlip({
  text = "Flip the letters",
  as: Tag = "p",
  direction = "right",
  stagger = 50,
  className,
  textClassName,
  flipTextClassName,
  style,
}: Text3DFlipProps) {
  const ref = useRef<HTMLElement>(null);
  const busy = useRef(false);

  const words = useMemo(() => {
    const parts = textOf(text).split(" ");
    return parts.map((word, i) => ({ letters: graphemes(word), space: i !== parts.length - 1 }));
  }, [text]);

  const flip = useCallback(() => {
    const root = ref.current;
    if (!root || busy.current) return;
    busy.current = true;
    const nodes = Array.from(root.querySelectorAll<HTMLElement>(".text-3d-flip-char"));
    if (!nodes.length) {
      busy.current = false;
      return;
    }
    const anims = nodes.map((node, i) =>
      node.animate(
        [{ transform: CONTAINER[direction] }, { transform: ROTATION[direction] }],
        {
          duration: FLIP_MS,
          delay: i * stagger,
          easing: EASE,
          fill: "forwards",
        },
      ),
    );
    Promise.all(anims.map((anim) => anim.finished.catch(() => null))).then(() => {
      for (const anim of anims) anim.cancel();
      busy.current = false;
    });
  }, [direction, stagger]);

  return (
    <Tag
      ref={ref}
      className={`relative flex flex-wrap ${className ?? ""}`.trim()}
      style={style}
      onMouseEnter={flip}
    >
      <span className="sr-only">{textOf(text)}</span>
      {words.map((word, wordIndex) => (
        <span key={wordIndex} className="inline-flex">
          {word.letters.map((char, charIndex) => (
            <CharBox
              key={charIndex}
              char={char}
              direction={direction}
              textClassName={textClassName}
              flipTextClassName={flipTextClassName}
            />
          ))}
          {word.space ? <span className="whitespace-pre"> </span> : null}
        </span>
      ))}
    </Tag>
  );
}

export default Text3DFlip;
