"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

const BLUR = 6;
const RISE = 14;
const INACTIVE = 0.15;

export type ScrollManifestoProps = {
  text?: string;
  /** Phrases to light up in the brand colour. */
  highlight?: string[];
  /** How many screens the pin lasts. */
  scrollLength?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** The nearest box that scrolls, or null for the page. */
function scrollBoxOf(node: HTMLElement | null): HTMLElement | null {
  let parent = node?.parentElement ?? null;
  while (parent && parent !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
}

/**
 * A statement that holds still while you scroll. The words lift, sharpen and
 * light up in reading order, so the line comes into focus one word at a time.
 */
export function ScrollManifesto({
  text = "Ship the product only you can build.",
  highlight = [],
  scrollLength = 2.5,
  className,
  style,
}: ScrollManifestoProps) {
  const outer = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [viewport, setViewport] = useState(0);
  const words = text.split(" ").filter(Boolean);

  // Words inside a highlighted phrase share the colour.
  const marked = new Set<number>();
  for (const phrase of highlight) {
    const target = phrase.trim().split(/\s+/).filter(Boolean).length;
    if (!target) continue;
    for (let i = 0; i + target <= words.length; i++) {
      if (words.slice(i, i + target).join(" ") === phrase.trim()) {
        for (let j = i; j < i + target; j++) marked.add(j);
      }
    }
  }

  useEffect(() => {
    const el = outer.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const box = scrollBoxOf(el);
      const height = box ? box.clientHeight : window.innerHeight;
      setViewport((current) => (Math.abs(current - height) > 1 ? height : current));
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - height);
      setProgress(clamp01(-rect.top / span));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [scrollLength]);

  const total = Math.max(1, words.length);
  const revealed = progress;
  const panel = viewport ? `${viewport}px` : "100vh";

  return (
    <div
      ref={outer}
      className={`relative w-full ${className ?? ""}`.trim()}
      style={{ height: viewport ? `${viewport * Math.max(1, scrollLength)}px` : `${Math.max(1, scrollLength) * 100}vh`, ...style }}
    >
      <div
        className="sticky top-0 flex w-full items-center justify-center px-6"
        style={{ height: panel }}
      >
        <p
          aria-label={text}
          className="mx-auto max-w-3xl text-center text-[clamp(1.5rem,4.5vw,2.6rem)] leading-[1.3] font-semibold tracking-tight"
        >
          {words.map((word, i) => {
            const start = (i / total) * 0.8;
            const local = clamp01((revealed - start) / Math.max(0.06, 0.2));
            return (
              <span
                key={i}
                aria-hidden="true"
                className="inline-block whitespace-pre"
                style={{
                  color: marked.has(i) ? "var(--brand)" : undefined,
                  filter: `blur(${((1 - local) * BLUR).toFixed(2)}px)`,
                  opacity: INACTIVE + (1 - INACTIVE) * local,
                  transform: `translateY(${((1 - local) * RISE).toFixed(2)}px)`,
                  willChange: "filter, transform, opacity",
                }}
              >
                {word}
                {i < words.length - 1 ? " " : ""}
              </span>
            );
          })}
        </p>
      </div>
    </div>
  );
}

export default ScrollManifesto;
