"use client";

import { useEffect, useMemo, useRef, type CSSProperties, type ElementType } from "react";

export type ScrollTextRevealSplit = "character" | "word";

export type ScrollTextRevealProps = {
  text?: string;
  /** Split into letters or words. */
  splitBy?: ScrollTextRevealSplit;
  as?: ElementType;
  /** Opacity of a part that is not reached yet. */
  inactiveOpacity?: number;
  /** Opacity of a revealed part. */
  activeOpacity?: number;
  /** Part of the scroll where the reveal finishes. */
  revealRatio?: number;
  className?: string;
  segmentClassName?: string;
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

function tokensOf(text: string, splitBy: ScrollTextRevealSplit) {
  return splitBy === "word" ? text.trim().split(/\s+/) : Array.from(text);
}

/**
 * The paragraph is cut into letters or words, and each part has its own slice of
 * the scroll. As the block crosses the screen the parts fade up in reading
 * order, so the line fills in at the pace of the reader.
 */
export function ScrollTextReveal({
  text = "Progressive reveal, driven by scroll.",
  splitBy = "character",
  as: Tag = "p",
  inactiveOpacity = 0.18,
  activeOpacity = 1,
  revealRatio = 0.85,
  className,
  segmentClassName,
  style,
}: ScrollTextRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const tokens = useMemo(() => tokensOf(text, splitBy), [text, splitBy]);
  const isWord = splitBy === "word";

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const parts = Array.from(el.querySelectorAll<HTMLElement>("[data-token]"));
    let frame = 0;

    const read = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const box = scrollBoxOf(el);
      const viewTop = box ? box.getBoundingClientRect().top : 0;
      const vh = box ? box.clientHeight : window.innerHeight;
      const start = viewTop + vh * 0.9;
      const end = viewTop + vh * 0.5 - rect.height / 2;
      const progress = clamp01((start - rect.top) / Math.max(1, start - end));
      const step = revealRatio / Math.max(1, parts.length);

      parts.forEach((part, index) => {
        const from = index * step;
        const to = Math.min(revealRatio, from + step * 1.5);
        const local = clamp01((progress - from) / Math.max(0.0001, to - from));
        part.style.opacity = String(inactiveOpacity + (activeOpacity - inactiveOpacity) * local);
      });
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
  }, [tokens.length, inactiveOpacity, activeOpacity, revealRatio]);

  return (
    <Tag ref={ref} className={`relative leading-relaxed ${className ?? ""}`.trim()} style={style}>
      {tokens.map((token, i) =>
        isWord ? (
          <span key={`${token}-${i}`} className="inline-block whitespace-nowrap">
            <span
              data-token=""
              aria-hidden="true"
              className={`inline ${segmentClassName ?? ""}`.trim()}
            >
              {token}
            </span>
            {i < tokens.length - 1 ? " " : null}
          </span>
        ) : token === " " ? (
          <span key={`space-${i}`}> </span>
        ) : (
          <span
            key={`${token}-${i}`}
            data-token=""
            aria-hidden="true"
            className={`inline ${segmentClassName ?? ""}`.trim()}
          >
            {token}
          </span>
        ),
      )}
    </Tag>
  );
}

export default ScrollTextReveal;
