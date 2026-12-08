"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { splitGraphemes } from "./graphemes";

type SignatureProps = {
  text?: string;
  fontSize?: number;
  duration?: number;
  delay?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * A signature that writes itself. Every letter is an SVG glyph that draws on
 * with a stroke, one after the other, like a pen moving across the page.
 */
export function Signature({
  text = "swash",
  fontSize = 72,
  duration = 1.5,
  delay = 0,
  color = "currentColor",
  className,
  style,
}: SignatureProps) {
  const textRef = useRef<SVGTextElement | null>(null);
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [on, setOn] = useState(false);
  const chars = splitGraphemes(text || " ");

  useLayoutEffect(() => {
    const node = textRef.current;
    if (!node) return;
    const measure = () => {
      try {
        const bbox = node.getBBox();
        if (!bbox.width) return;
        setBox({ x: bbox.x - 8, y: bbox.y - 8, width: bbox.width + 16, height: bbox.height + 16 });
      } catch {
        /* not laid out yet */
      }
    };
    measure();
    document.fonts?.ready?.then(measure).catch(() => {});
    const raf = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(raf);
  }, [text, fontSize]);

  useLayoutEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOn(true);
      return;
    }
    const timer = setTimeout(() => setOn(true), Math.max(0, delay * 1000));
    return () => clearTimeout(timer);
  }, [delay, text]);

  const dash = Math.max(fontSize * 3.2, 120);

  return (
    <span
      className={`inline-block ${className ?? ""}`.trim()}
      style={{ color, ...style }}
      role="img"
      aria-label={text}
    >
      <svg
        viewBox={box ? `${box.x} ${box.y} ${box.width} ${box.height}` : "0 0 600 200"}
        className="block h-auto w-full overflow-visible"
        aria-hidden="true"
        style={box ? undefined : { visibility: "hidden" }}
      >
        <text
          ref={textRef}
          x="0"
          y="0"
          fill="none"
          stroke={color}
          strokeWidth={Math.max(1.4, fontSize * 0.03)}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="italic tracking-[-0.01em] [font-family:var(--font-script,cursive)]"
          style={{ fontSize: `${fontSize}px` }}
        >
          {chars.map((char, i) => (
            <tspan
              key={`${i}-${char}`}
              className="transition-[stroke-dashoffset] ease-[cubic-bezier(0.35,0,0.25,1)]"
              style={{
                strokeDasharray: dash,
                strokeDashoffset: on ? 0 : dash,
                transitionDuration: `${duration}s`,
                transitionDelay: `${i * 0.2}s`,
              }}
            >
              {char}
            </tspan>
          ))}
        </text>
      </svg>
      <span className="sr-only">{text}</span>
    </span>
  );
}
