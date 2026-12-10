"use client";

import { Fragment, createElement, useEffect, useRef, type CSSProperties, type ElementType } from "react";
import { useInView } from "./use-in-view";
import { splitGraphemes } from "./graphemes";

type WeightWaveProps = {
  text?: string;
  as?: ElementType;
  low?: number;
  high?: number;
  speed?: number;
  wave?: number;
  trigger?: "view" | "mount";
  className?: string;
  style?: CSSProperties;
};

export function WeightWave({
  text = "Weight wave",
  as = "p",
  low = 200,
  high = 900,
  speed = 1,
  wave = 1.4,
  trigger = "view",
  className,
  style,
}: WeightWaveProps) {
  const { ref, inView } = useInView<HTMLElement>(false);
  const started = trigger === "mount" ? true : inView;
  const raf = useRef(0);

  useEffect(() => {
    if (!started) return;
    const host = ref.current;
    if (!host) return;
    const spans = Array.from(host.querySelectorAll<HTMLSpanElement>("[data-letter]"));
    if (!spans.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const span of spans) {
        span.style.fontWeight = String(high);
        span.style.opacity = "1";
      }
      return;
    }

    let disposed = false;
    const start = performance.now();

    const tick = (now: number) => {
      if (disposed) return;
      raf.current = requestAnimationFrame(tick);
      const t = ((now - start) / 1000) * 2.2 * speed;
      for (let i = 0; i < spans.length; i++) {
        const phase = Math.sin(t * wave - i * 0.55) * 0.5 + 0.5;
        const el = spans[i];
        el.style.fontWeight = String(Math.round(low + (high - low) * phase));
        el.style.opacity = (0.55 + phase * 0.45).toFixed(3);
      }
    };

    raf.current = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf.current);
    };
  }, [started, low, high, speed, wave, text]);

  return createElement(
    as,
    {
      ref,
      className: `relative block ${className ?? ""}`.trim(),
      style,
    },
    <span key="label" className="sr-only">
      {text}
    </span>,
    <span key="letters" aria-hidden="true" className="inline-block">
      {text.split("\n").map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 ? <br /> : null}
          {splitGraphemes(line).map((ch, i) => (
            <span key={i} data-letter className="inline-block whitespace-pre">
              {ch}
            </span>
          ))}
        </Fragment>
      ))}
    </span>,
  );
}
