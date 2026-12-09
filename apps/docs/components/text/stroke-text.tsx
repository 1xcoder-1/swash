"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { splitGraphemes } from "./graphemes";

type StrokeTextProps = {
  text?: string;
  strokeColor?: string;
  fillColor?: string;
  strokeWidth?: number;
  drawDuration?: number;
  fillDelay?: number;
  stagger?: number;
  ease?: "power2.out" | "power3.out" | "expo.out" | "linear";
  trigger?: "mount" | "scroll" | "hover" | "loop";
  fillMode?: "wipe" | "fade" | "none";
  wipeFrom?: "left" | "right" | "top" | "bottom";
  fontSize?: number;
  fontWeight?: number;
  fontFamily?: string;
  letterSpacing?: number;
  reverse?: boolean;
  strokeStyle?: "solid" | "dashed" | "dotted";
  dashLength?: number;
  marching?: boolean;
  hoverRedraw?: boolean;
  shadow?: boolean;
  shadowColor?: string;
  className?: string;
  style?: CSSProperties;
};

const EASES: Record<string, string> = {
  "power2.out": "cubic-bezier(0.25,0.46,0.45,0.94)",
  "power3.out": "cubic-bezier(0.215,0.61,0.355,1)",
  "expo.out": "cubic-bezier(0.19,1,0.22,1)",
  linear: "linear",
};

const WIPE: Record<string, string> = {
  left: "inset(0 100% 0 0)",
  right: "inset(0 0 0 100%)",
  top: "inset(0 0 100% 0)",
  bottom: "inset(100% 0 0 0)",
};

export function StrokeText({
  text = "Draw Attention",
  strokeColor = "#A78BFA",
  fillColor = "currentColor",
  strokeWidth = 1.4,
  drawDuration = 1.6,
  fillDelay = 0.2,
  stagger = 0.05,
  ease = "power2.out",
  trigger = "mount",
  fillMode = "wipe",
  wipeFrom = "left",
  fontSize = 128,
  fontWeight = 800,
  fontFamily = "inherit",
  letterSpacing = -4,
  reverse = false,
  strokeStyle = "solid",
  dashLength = 10,
  marching = false,
  hoverRedraw = false,
  shadow = false,
  shadowColor,
  className,
  style,
}: StrokeTextProps) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>(false);
  const textRef = useRef<SVGTextElement | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [on, setOn] = useState(false);
  const [round, setRound] = useState(0);
  const baseId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const wipeId = `stroke-wipe-${baseId}`;
  const shadowId = `stroke-shadow-${baseId}`;
  const chars = splitGraphemes(String(text ?? ""));
  const active = trigger === "scroll" ? inView : true;

  const dash = Math.max(fontSize * 7, 200);
  const pattern =
    strokeStyle === "dotted"
      ? { array: `0 ${Math.max(dashLength, strokeWidth * 1.8)}`, period: Math.max(dashLength, strokeWidth * 1.8) }
      : strokeStyle === "dashed"
        ? {
            array: `${Math.max(dashLength - strokeWidth, 0.5)} ${dashLength * 0.6 + strokeWidth}`,
            period: Math.max(dashLength - strokeWidth, 0.5) + dashLength * 0.6 + strokeWidth,
          }
        : null;

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;
    const measure = () => {
      let bbox: DOMRect;
      try {
        bbox = node.getBBox();
      } catch {
        return;
      }
      if (!bbox || !bbox.width) return;
      const pad = Math.max(strokeWidth, fontSize * 0.1);
      const next = {
        x: bbox.x - pad,
        y: bbox.y - pad,
        width: bbox.width + pad * 2,
        height: bbox.height + pad * 2,
      };
      setBox((prev) =>
        prev &&
        Math.abs(prev.x - next.x) < 0.5 &&
        Math.abs(prev.width - next.width) < 0.5 &&
        Math.abs(prev.y - next.y) < 0.5 &&
        Math.abs(prev.height - next.height) < 0.5
          ? prev
          : next,
      );
    };
    measure();
    document.fonts?.ready?.then(measure).catch(() => {});
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    if (ref.current) observer?.observe(ref.current);
    return () => observer?.disconnect();
  }, [chars, fontFamily, fontSize, fontWeight, letterSpacing, strokeWidth, ref]);

  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setOn(true);
      return;
    }
    setOn(false);
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setOn(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [active, reduced, round, text, trigger]);

  useEffect(() => {
    if (trigger !== "loop" || reduced) return;
    const total = (drawDuration + fillDelay + chars.length * stagger + 0.9) * 1000;
    const timer = setInterval(() => setRound((value) => value + 1), total);
    return () => clearInterval(timer);
  }, [trigger, reduced, drawDuration, fillDelay, chars.length, stagger]);

  const fontStyle: CSSProperties = {
    fontFamily,
    fontSize: `${fontSize}px`,
    fontWeight,
    letterSpacing: `${letterSpacing}px`,
  };
  const viewBox = box
    ? `${box.x} ${box.y} ${box.width} ${box.height}`
    : `0 ${-fontSize} 600 ${fontSize * 1.3}`;
  const delayFor = (index: number) => (reverse ? chars.length - 1 - index : index) * stagger;
  const fillOn = on && fillMode !== "none";
  const wipeOrigin =
    wipeFrom === "right"
      ? "right center"
      : wipeFrom === "top"
        ? "center top"
        : wipeFrom === "bottom"
          ? "center bottom"
          : "left center";

  return (
    <span
      ref={ref}
      className={`inline-block ${trigger === "hover" ? "cursor-pointer" : ""} ${className ?? ""}`.trim()}
      style={{ ...style, width: box ? `${box.width}px` : undefined }}
      role="img"
      aria-label={String(text ?? "")}
      onPointerEnter={
        trigger === "hover" || hoverRedraw
          ? () => {
              setOn(false);
              setRound((value) => value + 1);
            }
          : undefined
      }
    >
      <svg
        className="block h-auto w-full overflow-visible"
        viewBox={viewBox}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
        style={box ? undefined : { visibility: "hidden" }}
      >
        <defs>
          <clipPath id={wipeId} clipPathUnits="userSpaceOnUse">
            <rect
              x={box?.x ?? 0}
              y={box?.y ?? 0}
              width={box?.width ?? 0}
              height={box?.height ?? 0}
              style={{
                transformBox: "fill-box",
                transformOrigin: wipeOrigin,
                transform:
                  fillOn && fillMode === "wipe"
                    ? "none"
                    : wipeFrom === "left"
                      ? "scaleX(0)"
                      : wipeFrom === "right"
                        ? "scaleX(0)"
                        : "scaleY(0)",
                transition: `transform ${Math.max(0.4, drawDuration * 0.5)}s cubic-bezier(0.455,0.03,0.515,0.955) ${drawDuration + fillDelay}s`,
              }}
            />
          </clipPath>
          {shadow ? (
            <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow
                dx={fontSize * 0.06}
                dy={fontSize * 0.06}
                stdDeviation={fontSize * 0.016}
                floodColor={shadowColor || strokeColor}
                floodOpacity={fillOn ? 0.5 : 0}
              />
            </filter>
          ) : null}
        </defs>

        <text
          ref={textRef}
          x="0"
          y="0"
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray={pattern?.array}
          style={fontStyle}
        >
          {chars.map((char, index) => (
            <tspan
              key={`s-${index}`}
              style={{
                strokeDasharray: pattern ? pattern.array : dash,
                strokeDashoffset: on ? 0 : pattern ? 0 : dash,
                opacity: pattern ? 1 : undefined,
                transition: `stroke-dashoffset ${drawDuration}s ${EASES[ease] ?? EASES["power2.out"]} ${delayFor(index)}s`,
                animation:
                  pattern && marching
                    ? `march ${Math.max(0.6, pattern.period / (fontSize * 0.22))}s linear infinite`
                    : undefined,
              }}
            >
              {char}
            </tspan>
          ))}
        </text>

        <g filter={shadow ? `url(#${shadowId})` : undefined}>
          <text
            x="0"
            y="0"
            fill={fillColor}
            stroke="none"
            style={{
              ...fontStyle,
              clipPath: fillMode === "wipe" ? `url(#${wipeId})` : undefined,
              opacity: fillMode === "fade" ? (fillOn ? 1 : 0) : 1,
              transition: `opacity ${Math.max(0.4, drawDuration * 0.5)}s ease ${drawDuration + fillDelay}s`,
            }}
          >
            {chars.map((char, index) => (
              <tspan key={`f-${index}`}>{char}</tspan>
            ))}
          </text>
        </g>
      </svg>
      <span className="sr-only">{text}</span>
    </span>
  );
}
