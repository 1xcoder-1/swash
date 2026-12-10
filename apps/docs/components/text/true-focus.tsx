"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

const CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"] as const;
const FRAME_GAP = 10;
const SMOOTH_EASE = "cubic-bezier(0.65, 0, 0.35, 1)";
const SPRING_CSS = "cubic-bezier(0.34, 1.56, 0.64, 1)";

type FocusStyle = "brackets" | "box" | "underline" | "highlight";

export type TrueFocusProps = {
  sentence?: string;
  separator?: string;
  manualMode?: boolean;
  focusStyle?: FocusStyle;
  order?: "sequential" | "random";
  easing?: "smooth" | "spring";
  blurAmount?: number;
  focusScale?: number;
  borderColor?: string;
  highlightColor?: string;
  glowColor?: string;
  animationDuration?: number;
  pauseBetweenAnimations?: number;
  cornerSize?: number;
  borderWidth?: number;
  unfocusedOpacity?: number;
  className?: string;
  style?: CSSProperties;
};

type Rect = { x: number; y: number; width: number; height: number };

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * One word of a sentence is sharp and framed; the others blur out. The frame
 * moves to the next word on a timer, or on hover in manual mode.
 */
export function TrueFocus({
  sentence = "True Focus",
  separator = " ",
  manualMode = false,
  focusStyle = "brackets",
  order = "sequential",
  easing = "smooth",
  blurAmount = 5,
  focusScale = 1,
  borderColor = "var(--brand)",
  highlightColor,
  glowColor = "transparent",
  animationDuration = 0.5,
  pauseBetweenAnimations = 1,
  cornerSize = 16,
  borderWidth = 3,
  unfocusedOpacity = 1,
  className,
  style,
}: TrueFocusProps) {
  const words = sentence.split(separator).filter((word) => word.trim() !== "");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [frame, setFrame] = useState<Rect | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const activeIndex = words.length ? currentIndex % words.length : -1;
  const duration = animationDuration;

  useEffect(() => {
    if (manualMode || words.length < 2) return;
    const timer = window.setInterval(
      () => {
        const roll = Math.random();
        setCurrentIndex((prev) => {
          const current = prev % words.length;
          if (order !== "random") return (current + 1) % words.length;
          const next = Math.floor(roll * (words.length - 1));
          return next >= current ? next + 1 : next;
        });
      },
      (animationDuration + pauseBetweenAnimations) * 1000,
    );
    return () => window.clearInterval(timer);
  }, [manualMode, animationDuration, pauseBetweenAnimations, words.length, order]);

  useIsoLayoutEffect(() => {
    const box = container.current;
    const word = wordRefs.current[activeIndex];
    if (!box || !word) return;
    const measure = () => {
      const next = { x: word.offsetLeft, y: word.offsetTop, width: word.offsetWidth, height: word.offsetHeight };
      setFrame((prev) =>
        prev && prev.x === next.x && prev.y === next.y && prev.width === next.width && prev.height === next.height
          ? prev
          : next,
      );
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    wordRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [activeIndex, sentence, separator]);

  const scaled = frame && {
    x: frame.x - (frame.width * (focusScale - 1)) / 2,
    y: frame.y - (frame.height * (focusScale - 1)) / 2,
    width: frame.width * focusScale,
    height: frame.height * focusScale,
  };

  const corners = scaled && {
    "top-left": { x: scaled.x - FRAME_GAP, y: scaled.y - FRAME_GAP },
    "top-right": { x: scaled.x + scaled.width + FRAME_GAP - cornerSize, y: scaled.y - FRAME_GAP },
    "bottom-left": { x: scaled.x - FRAME_GAP, y: scaled.y + scaled.height + FRAME_GAP - cornerSize },
    "bottom-right": {
      x: scaled.x + scaled.width + FRAME_GAP - cornerSize,
      y: scaled.y + scaled.height + FRAME_GAP - cornerSize,
    },
  };

  const shapes = scaled && {
    box: { x: scaled.x - FRAME_GAP, y: scaled.y - FRAME_GAP, width: scaled.width + FRAME_GAP * 2, height: scaled.height + FRAME_GAP * 2 },
    underline: { x: scaled.x, y: scaled.y + scaled.height + FRAME_GAP * 0.4, width: scaled.width, height: borderWidth },
    highlight: {
      x: scaled.x - scaled.height * 0.14,
      y: scaled.y + scaled.height * 0.04,
      width: scaled.width + scaled.height * 0.28,
      height: scaled.height * 0.92,
    },
  };

  const move = `left ${duration}s ${SMOOTH_EASE}, top ${duration}s ${SMOOTH_EASE}, width ${duration}s ${SMOOTH_EASE}, height ${duration}s ${SMOOTH_EASE}, opacity ${Math.min(duration, 0.3)}s linear`;
  const shapeBase: CSSProperties = { position: "absolute", top: 0, left: 0, transition: move };
  const place = (box: Rect): CSSProperties => ({ width: box.width, height: box.height, transform: `translate3d(${box.x}px, ${box.y}px, 0)` });

  return (
    <div
      ref={container}
      className={`relative flex flex-wrap items-center justify-center gap-[1em] select-none ${className ?? ""}`.trim()}
      style={
        {
          "--tf-border": borderColor,
          "--tf-highlight": `color-mix(in srgb, ${highlightColor ?? borderColor} 30%, transparent)`,
          "--tf-glow": glowColor,
          ...style,
        } as CSSProperties
      }
    >
      {focusStyle === "highlight" && shapes && (
        <span
          aria-hidden="true"
          style={{
            ...shapeBase,
            ...place(shapes.highlight),
            borderRadius: 6,
            background: "var(--tf-highlight)",
            pointerEvents: "none",
          }}
        />
      )}

      {words.map((word, index) => {
        const isActive = index === activeIndex;
        return (
          <span
            key={index}
            ref={(el) => {
              wordRefs.current[index] = el;
            }}
            onMouseEnter={() => {
              if (manualMode) setCurrentIndex(index);
            }}
            className="relative cursor-pointer text-[clamp(1.6rem,6vw,3rem)] font-black"
            style={{
              filter: `blur(${isActive ? 0 : blurAmount}px)`,
              opacity: isActive ? 1 : unfocusedOpacity,
              transform: focusScale !== 1 ? `scale(${isActive ? focusScale : 1})` : undefined,
              transition: `filter ${duration}s ease, opacity ${duration}s ease, transform ${duration}s ${easing === "spring" ? SPRING_CSS : SMOOTH_EASE}`,
            }}
          >
            {word}
          </span>
        );
      })}

      {shapes && corners && focusStyle !== "highlight" && (
        <div aria-hidden="true" className="pointer-events-none absolute top-0 left-0">
          {focusStyle === "box" && (
            <span
              style={{
                ...shapeBase,
                ...place(shapes.box),
                boxSizing: "border-box",
                border: `${borderWidth}px solid var(--tf-border)`,
                borderRadius: 6,
                filter: "drop-shadow(0 0 4px var(--tf-glow))",
              }}
            />
          )}
          {focusStyle === "underline" && (
            <span
              style={{
                ...shapeBase,
                ...place(shapes.underline),
                borderRadius: borderWidth / 2,
                background: "var(--tf-border)",
                filter: "drop-shadow(0 0 4px var(--tf-glow))",
              }}
            />
          )}
          {focusStyle !== "box" &&
            focusStyle !== "underline" &&
            CORNERS.map((corner) => (
              <span
                key={corner}
                style={{
                  ...shapeBase,
                  ...place({ ...corners[corner], width: cornerSize, height: cornerSize }),
                  boxSizing: "border-box",
                  border: `${borderWidth}px solid var(--tf-border)`,
                  borderRadius: 3,
                  filter: "drop-shadow(0 0 4px var(--tf-glow))",
                  borderTop: corner.startsWith("bottom") ? "none" : undefined,
                  borderBottom: corner.startsWith("top") ? "none" : undefined,
                  borderLeft: corner.endsWith("right") ? "none" : undefined,
                  borderRight: corner.endsWith("left") ? "none" : undefined,
                }}
              />
            ))}
        </div>
      )}
    </div>
  );
}

export default TrueFocus;
