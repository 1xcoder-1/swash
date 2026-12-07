"use client";

import {
  Children,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useInView } from "./use-in-view";

type ReadAlongProps = {
  text?: string;
  children?: ReactNode;
  wpm?: number;
  loop?: boolean;
  trigger?: "view" | "mount";
  className?: string;
};

const DEFAULT_TEXT =
  "Good motion is the part of a design that people feel before they ever stop to read it. It should help the eye, not fight it.";

/** Split text into words, and keep icons whole as one word each. */
function tokenize(input: ReactNode): ReactNode[] {
  const out: ReactNode[] = [];
  const walk = (node: ReactNode) => {
    if (node === null || node === undefined || typeof node === "boolean") return;
    if (typeof node === "string" || typeof node === "number") {
      String(node)
        .split(/\s+/)
        .filter(Boolean)
        .forEach((word) => out.push(word));
      return;
    }
    if (Array.isArray(node)) {
      Children.forEach(node, walk);
      return;
    }
    out.push(node);
  };
  walk(input);
  return out;
}

const HANDLES = [
  "left-0 top-0 -translate-x-1/2 -translate-y-1/2",
  "right-0 top-0 translate-x-1/2 -translate-y-1/2",
  "left-0 bottom-0 -translate-x-1/2 translate-y-1/2",
  "right-0 bottom-0 translate-x-1/2 translate-y-1/2",
];

/**
 * The paragraph reads itself. The current word sits inside a selection frame
 * with four corner handles that glides from word to word, icons and emoji
 * included, while the rest of the line stays quiet.
 */
export function ReadAlong({
  text,
  children,
  wpm = 240,
  loop = true,
  trigger = "view",
  className,
}: ReadAlongProps) {
  const { ref, inView } = useInView<HTMLDivElement>(false);
  const started = trigger === "mount" ? true : inView;
  const tokens = tokenize(children ?? text ?? DEFAULT_TEXT);
  const plain = tokens.filter((token) => typeof token === "string").join(" ");
  const tokensKey = tokens
    .map((token) => (typeof token === "string" ? token : "icon"))
    .join("|");
  const pRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [box, setBox] = useState<{ left: number; top: number; width: number; height: number } | null>(
    null,
  );
  const active = hover ?? index;

  useEffect(() => {
    if (!started) return;
    if (tokens.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIndex(tokens.length - 1);
      return;
    }

    const stepMs = Math.max(90, 60000 / Math.max(60, wpm));
    const settleMs = 900;
    let cursor = 0;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;

    setIndex(0);

    const advance = () => {
      if (cancelled) return;
      if (cursor >= tokens.length) {
        if (!loop) return;
        timer = setTimeout(() => {
          if (cancelled) return;
          cursor = 0;
          setIndex(0);
          timer = setTimeout(advance, stepMs);
        }, settleMs);
        return;
      }
      setIndex(cursor);
      cursor += 1;
      timer = setTimeout(advance, stepMs);
    };

    timer = setTimeout(advance, 240);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [started, tokensKey, tokens.length, wpm, loop]);

  useEffect(() => {
    const p = pRef.current;
    if (!p) return;

    const measure = () => {
      const el = wordRefs.current[active];
      if (!el) return;
      const pRect = p.getBoundingClientRect();
      const rect = el.getBoundingClientRect();
      const fontSize = parseFloat(getComputedStyle(p).fontSize) || 20;
      const height = fontSize * 1.5;
      setBox({
        left: rect.left - pRect.left - 6,
        top: rect.top - pRect.top + (rect.height - height) / 2,
        width: rect.width + 12,
        height,
      });
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(p);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [active, tokensKey]);

  return (
    <div ref={ref} className={`relative ${className ?? ""}`.trim()}>
      <span className="sr-only">{text ?? plain}</span>
      <p
        ref={pRef}
        aria-hidden="true"
        onPointerLeave={() => setHover(null)}
        className="relative text-[19px] leading-[1.95] tracking-[-0.005em] text-pretty sm:text-xl"
      >
        {tokens.map((token, i) => (
          <span
            key={`${i}-${typeof token === "string" ? token : "icon"}`}
            ref={(el) => {
              wordRefs.current[i] = el;
            }}
            onPointerEnter={() => setHover(i)}
            className={`transition-colors duration-300 ease-out ${
              i === active
                ? "text-foreground"
                : i < index
                  ? "text-foreground/70"
                  : "text-muted-foreground/55"
            }`}
          >
            {token}{" "}
          </span>
        ))}

        <span
          aria-hidden="true"
          className="pointer-events-none absolute border-[1.5px] border-[var(--brand)]"
          style={{
            ...(box ?? { left: 0, top: 0, width: 0, height: 0, opacity: 0 }),
            transition:
              "left 300ms cubic-bezier(0.33, 1, 0.68, 1), top 300ms cubic-bezier(0.33, 1, 0.68, 1), width 300ms cubic-bezier(0.33, 1, 0.68, 1), height 300ms cubic-bezier(0.33, 1, 0.68, 1), opacity 200ms ease",
          }}
        >
          {HANDLES.map((position) => (
            <span
              key={position}
              className={`absolute size-[7px] rounded-[1px] border-[1.5px] border-[var(--brand)] bg-background ${position}`}
            />
          ))}
          {box && hover !== null ? (
            <span className="absolute left-1/2 top-full mt-1.5 -translate-x-1/2 rounded-[3px] bg-[var(--brand)] px-1.5 py-0.5 font-mono text-[10px] font-medium whitespace-nowrap text-white">
              {Math.round(box.width)} × {Math.round(box.height)}
            </span>
          ) : null}
        </span>
      </p>
    </div>
  );
}
