"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { ICON_PATHS, ICON_STROKE, spokenText, tokenizeLine, type IconName } from "./icons";

type Direction = "left" | "right" | "middle";

type BlueprintProps = {
  text?: string;
  /** A smaller line under the word. */
  subtext?: string;
  size?: number;
  accent?: string;
  color?: string;
  speed?: number;
  stagger?: number;
  /** Where the drawing starts. */
  direction?: Direction;
  guides?: boolean;
  className?: string;
  style?: CSSProperties;
};

type Letter = { ch: string; x: number; w: number; icon?: IconName };

/** The icon column is one em wide, with a small gap on each side. */
const ICON_UNIT = 100;
const ICON_GAP = 0.14;

const VIEW_H = 142;
const BASELINE = 104;
const CAP_TOP = 24;
const X_HEIGHT = 62;
const PAD = 22;
const GAP = 12;
const SUB_SIZE = 46;
const SUB_GAP = 26;

export function Blueprint({
  text = "Swash",
  subtext,
  size = 120,
  accent = "var(--brand, currentColor)",
  color = "currentColor",
  speed = 1,
  stagger = 0.09,
  direction = "left",
  guides = true,
  className,
  style,
}: BlueprintProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [letters, setLetters] = useState<Letter[]>([]);
  const [width, setWidth] = useState(0);
  const [run, setRun] = useState(0);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const measure = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const cs = getComputedStyle(host);
      const family = cs.fontFamily || "sans-serif";
      const weight = cs.fontWeight || "800";
      ctx.font = `${weight} 100px ${family}`;

      let x = 0;
      const out: Letter[] = tokenizeLine(text).map((token) => {
        if (token.kind === "icon") {
          const w = ICON_UNIT * (1 + ICON_GAP * 2);
          const item = { ch: "", x, w, icon: token.name };
          x += w;
          return item;
        }
        const w = ctx.measureText(token.ch).width;
        const item = { ch: token.ch, x, w };
        x += w;
        return item;
      });
      setLetters(out);
      setWidth(Math.max(1, x));
    };

    measure();
    if (document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [text]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRun((n) => n + 1);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  const viewW = Math.max(1, width + PAD * 2);
  const viewH = VIEW_H + (subtext ? SUB_SIZE + SUB_GAP + 12 : 0);
  const scale = size / 100;
  const rate = Math.max(0.1, speed);
  const fontStyle = { fontFamily: "inherit", fontSize: 100, fontWeight: 800 };
  const frame = {
    left: PAD - GAP,
    right: PAD + width + GAP,
    top: CAP_TOP - GAP,
    bottom: BASELINE + GAP + 14,
  };
  const handles = [
    { x: frame.left, y: frame.top, kind: "square" as const },
    { x: frame.right, y: frame.top, kind: "square" as const },
    { x: frame.left, y: frame.bottom, kind: "square" as const },
    { x: frame.right, y: frame.bottom, kind: "square" as const },
    { x: (frame.left + frame.right) / 2, y: frame.top, kind: "circle" as const },
    { x: (frame.left + frame.right) / 2, y: frame.bottom, kind: "circle" as const },
  ];
  const handleDelay = 0.1 / rate;
  const order = (index: number) => {
    if (direction === "right") return letters.length - 1 - index;
    if (direction === "middle") return Math.abs(index - (letters.length - 1) / 2);
    return index;
  };
  const guideOrigin = direction === "right" ? "right center" : direction === "middle" ? "center" : "left center";
  const middleX = (frame.left + frame.right) / 2;
  const markRank = handles
    .map((point, index) => ({ index, far: Math.abs(point.x - middleX) }))
    .sort((a, b) => a.far - b.far || a.index - b.index)
    .map((item) => item.index);
  const markOrder = (index: number) => {
    if (direction === "middle") return markRank.indexOf(index);
    if (direction === "right") return handles.length - 1 - index;
    return index;
  };

  return (
    <div
      ref={hostRef}
      className={`relative flex w-full items-center justify-center ${className ?? ""}`.trim()}
      style={{ ...style, color }}
    >
      <div
        className="relative inline-flex items-end gap-[0.02em] leading-none"
        style={{ height: (size * viewH) / 100 }}
      >
        {guides ? (
          <div aria-hidden="true" className="pointer-events-none absolute -top-[0.18em] -right-[0.1em] -bottom-[0.1em] -left-[0.1em]" style={{ color: accent }}>
            {[
              { y: CAP_TOP, label: "cap" },
              { y: X_HEIGHT, label: "x" },
              { y: BASELINE, label: "base" },
            ].map((guide, i) => (
              <div
                key={guide.label}
                className="absolute inset-x-0 h-px origin-left scale-x-0 animate-guide bg-[linear-gradient(to_right,currentColor_50%,transparent_50%)] bg-[length:6px_1px] opacity-0"
                style={{
                  top: `${guide.y * scale}px`,
                  transformOrigin: guideOrigin,
                  animationDelay: `${(i * 0.12) / rate}s`,
                  animationDuration: `${2.4 / rate}s`,
                }}
              >
                <span className="absolute -top-[1.35em] right-0 font-mono text-[8px] tracking-[0.08em] uppercase opacity-55">
                  {guide.label}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <svg
          key={run}
          viewBox={`0 0 ${viewW} ${viewH}`}
          width={viewW * scale}
          height={viewH * scale}
          role="img"
          aria-label={subtext ? `${spokenText(text)}. ${spokenText(subtext)}` : spokenText(text)}
          className="h-auto max-w-full"
        >
          {letters.map((letter, i) => {
            const delay = (order(i) * stagger) / rate;
            const drawDelay = delay + 0.35 / rate;
            const fillDelay = delay + 1.05 / rate;
            if (letter.icon) {
              // Same baseline as the letters, and a stroke weight that reads with them.
              const box = 74;
              return (
                <g
                  key={`${letter.icon}-${i}`}
                  className="animate-letter [transform-box:fill-box] origin-center"
                  style={{
                    animationDelay: `${Math.max(0, delay - 0.05 / rate)}s`,
                    animationDuration: `${0.62 / rate}s`,
                  }}
                >
                  <svg
                    x={PAD + letter.x + ICON_UNIT * ICON_GAP}
                    y={BASELINE - box + 2}
                    width={box}
                    height={box}
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <g
                      stroke={accent}
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {ICON_PATHS[letter.icon].map((d) => (
                        <path key={d} d={d} />
                      ))}
                    </g>
                  </svg>
                </g>
              );
            }
            return (
              <g
                key={`${letter.ch}-${i}`}
                className="animate-letter [transform-box:fill-box] origin-center"
                style={{
                  animationDelay: `${Math.max(0, delay - 0.05 / rate)}s`,
                  animationDuration: `${0.62 / rate}s`,
                }}
              >
                <text
                  x={PAD + letter.x}
                  y={BASELINE}
                  className="fill-current opacity-[0.08]"
                  style={fontStyle}
                >
                  {letter.ch}
                </text>
                <g
                  className="animate-settle"
                  style={{
                    animationDelay: `${drawDelay + 0.5 / rate}s`,
                    animationDuration: `${0.7 / rate}s`,
                  }}
                >
                  <text
                    x={PAD + letter.x}
                    y={BASELINE}
                    className="animate-draw fill-none stroke-current [stroke-dasharray:240] [stroke-dashoffset:240] [stroke-width:1.2]"
                    style={{
                      ...fontStyle,
                      color: accent,
                      animationDelay: `${drawDelay}s`,
                      animationDuration: `${0.9 / rate}s`,
                    }}
                  >
                    {letter.ch}
                  </text>
                </g>
                <text
                  x={PAD + letter.x}
                  y={BASELINE}
                  fill={color}
                  className="animate-flood opacity-0"
                  style={{
                    ...fontStyle,
                    animationDelay: `${fillDelay}s`,
                    animationDuration: `${0.5 / rate}s`,
                  }}
                >
                  {letter.ch}
                </text>
              </g>
            );
          })}
          {subtext ? (
            <text
              x={viewW / 2}
              y={BASELINE + SUB_GAP}
              textAnchor="middle"
              fill={color}
              className="animate-flood opacity-0"
              style={{
                fontFamily: "inherit",
                fontSize: SUB_SIZE,
                fontWeight: 800,
                letterSpacing: "-0.01em",
                animationDelay: `${(letters.length * stagger) / rate + 1.15 / rate}s`,
                animationDuration: `${0.6 / rate}s`,
              }}
            >
              {spokenText(subtext)}
            </text>
          ) : null}
          {handles.map((point, pi) =>
            point.kind === "square" ? (
              <rect
                key={pi}
                x={point.x - 2.4}
                y={point.y - 2.4}
                width={4.8}
                height={4.8}
                className="animate-mark fill-current opacity-0 [transform-box:fill-box] origin-center"
                style={{
                  color: accent,
                  animationDelay: `${handleDelay + (markOrder(pi) * 0.06) / rate}s`,
                  animationDuration: `${2.4 / rate}s`,
                }}
              />
            ) : (
              <circle
                key={pi}
                cx={point.x}
                cy={point.y}
                r={2.6}
                className="animate-mark fill-none stroke-current opacity-0 [stroke-width:1.2] [transform-box:fill-box] origin-center"
                style={{
                  color: accent,
                  animationDelay: `${handleDelay + (markOrder(pi) * 0.06) / rate}s`,
                  animationDuration: `${2.4 / rate}s`,
                }}
              />
            ),
          )}
        </svg>
      </div>
    </div>
  );
}
