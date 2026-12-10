"use client";

import { useEffect, useRef, useState } from "react";

type TextRevealProps = {
  text?: string;
  /** Scroll inside the component instead of the page, good for cards and docs. */
  scroller?: boolean;
  className?: string;
};

/**
 * Scroll-linked text reveal: the words start as a faint ghost and turn solid
 * one by one as the section passes through the viewport.
 */
export function TextReveal({
  text = "Magic words will change the way you read this line.",
  scroller = false,
  className,
}: TextRevealProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      if (scroller) {
        const max = el.scrollHeight - el.clientHeight;
        setProgress(max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0);
        return;
      }
      const rect = el.getBoundingClientRect();
      const span = Math.max(1, rect.height - window.innerHeight * 0.5);
      const next = Math.min(1, Math.max(0, (window.innerHeight * 0.5 - rect.top) / span));
      setProgress(next);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [scroller]);

  const body = (
    <div className={`sticky top-0 flex items-center ${scroller ? "h-[320px]" : "h-[50vh]"}`}>
      <p className="relative mx-auto max-w-3xl px-2 text-2xl font-semibold leading-[1.35] text-pretty sm:text-3xl">
        <span aria-hidden="true" className="absolute inset-0 text-muted-foreground/25">
          {words.map((word, i) => (
            <span key={`ghost-${i}`} className="inline-block whitespace-pre">
              {word}{" "}
            </span>
          ))}
        </span>
        <span className="relative">
          {words.map((word, i) => {
            const start = i / Math.max(1, words.length);
            const end = start + 1 / Math.max(1, words.length);
            const local = Math.min(1, Math.max(0, (progress - start) / Math.max(0.0001, end - start)));
            return (
              <span
                key={`word-${i}`}
                className="inline-block whitespace-pre text-foreground"
                style={{ opacity: local }}
              >
                {word}{" "}
              </span>
            );
          })}
        </span>
        <span className="sr-only">{text}</span>
      </p>
    </div>
  );

  if (scroller) {
    return (
      <div
        ref={sectionRef}
        className={`relative h-[320px] w-full overflow-y-auto overscroll-contain rounded-lg border border-border/60 bg-background/40 [scrollbar-width:thin] ${className ?? ""}`.trim()}
      >
        <div className="h-[200vh]">{body}</div>
      </div>
    );
  }

  return (
    <div ref={sectionRef} className={`relative h-[200vh] ${className ?? ""}`.trim()}>
      {body}
    </div>
  );
}
