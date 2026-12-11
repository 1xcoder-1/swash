"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

const DEFAULT_WORDS = ["Hello", "bonjour", "Ciao", "Olà", "やあ", "Hallå", "Guten tag", "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ ਜੀ"];

export type WordsPreloaderProps = {
  words?: string[];
  /** How long the cover stays before it lifts, in ms. */
  duration?: number;
  /** Content shown under the cover. */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * A cover that shows one word at a time, in a new language every 150ms. Then
 * the whole sheet lifts away and its curved bottom flattens, so the page under
 * it is ready when the curtain leaves.
 */
export function WordsPreloader({
  words = DEFAULT_WORDS,
  duration = 2000,
  children,
  className,
  style,
}: WordsPreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const leave = window.setTimeout(() => setExiting(true), Math.max(0, duration));
    const gone = window.setTimeout(() => setVisible(false), Math.max(0, duration) + 1000);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(gone);
    };
  }, [duration]);

  useEffect(() => {
    if (exiting) return;
    if (index >= words.length - 1) return;
    const timer = window.setTimeout(() => setIndex((i) => i + 1), index === 0 ? 1000 : 150);
    return () => window.clearTimeout(timer);
  }, [index, words.length, exiting]);

  return (
    <div
      className={`relative h-full min-h-80 w-full overflow-hidden ${className ?? ""}`.trim()}
      style={style}
    >
      {visible ? <Cover words={words} index={index} exiting={exiting} /> : null}
      <div className="flex h-full min-h-80 w-full items-center justify-center">
        {children ?? "Your landing page"}
      </div>
    </div>
  );
}

function Cover({
  words,
  index,
  exiting,
}: {
  words: string[];
  index: number;
  exiting: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = root.current;
    if (!el) return;
    const measure = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The word fades up once, when the cover is measured.
  useEffect(() => {
    const el = word.current;
    if (!el || size.width === 0) return;
    if (reduced.current || typeof el.animate !== "function") {
      el.style.opacity = "0.75";
      return;
    }
    const anim = el.animate([{ opacity: 0 }, { opacity: 0.75 }], {
      duration: 1000,
      delay: 200,
      easing: "ease",
      fill: "backwards",
    });
    return () => anim.cancel();
  }, [size.width]);

  // Lift the sheet and flatten its curve, as one move.
  useEffect(() => {
    const sheet = root.current;
    if (!sheet || !exiting || size.width === 0) return;
    if (reduced.current || typeof sheet.animate !== "function") return;

    const lift = sheet.animate(
      [
        { top: "0%", offset: 0 },
        { top: "0%", offset: 0.2 },
        { top: "-100%", offset: 1 },
      ],
      { duration: 1000, easing: "linear", fill: "forwards" },
    );

    const curve = path.current;
    const { width, height } = size;
    const curveAt = (p: number) => {
      const control = height + 300 + (height - (height + 300)) * p;
      return `M0 0 L${width} 0 L${width} ${height} Q${width / 2} ${control} 0 ${height} L0 0`;
    };

    let frame = 0;
    let startedAt = 0;
    const tick = (now: number) => {
      if (!startedAt) startedAt = now;
      const raw = Math.min(1, Math.max(0, (now - startedAt - 300) / 700));
      const eased = 1 - (1 - raw) ** 3;
      curve?.setAttribute("d", curveAt(eased));
      if (raw < 1) frame = requestAnimationFrame(tick);
    };
    curve?.setAttribute("d", curveAt(0));
    frame = requestAnimationFrame(tick);

    return () => {
      lift.cancel();
      cancelAnimationFrame(frame);
    };
  }, [exiting, size]);

  return (
    <div
      ref={root}
      className="absolute inset-0 z-20 flex items-center justify-center bg-background"
      style={{ top: 0 }}
    >
      {size.width > 0 ? (
        <>
          <p
            ref={word}
            className="absolute z-10 text-5xl font-semibold tracking-tighter text-foreground md:text-6xl"
          >
            {words[index]}
          </p>
          <svg className="absolute top-0 h-[calc(100%+300px)] w-full">
            <path
              ref={path}
              className="fill-background"
              d={`M0 0 L${size.width} 0 L${size.width} ${size.height} Q${size.width / 2} ${size.height + 300} 0 ${size.height} L0 0`}
            />
          </svg>
        </>
      ) : null}
    </div>
  );
}

export default WordsPreloader;
