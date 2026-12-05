"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/** Quick out of the gate, long settle, like a keynote build. */
const BUILD_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const EXIT_EASE = "cubic-bezier(0.4, 0, 0.2, 1)";

/** The first word lands alone; every later word pushes the line. */
const FIRST_MS = 340;
const PUSH_MS = 430;
const EXIT_MS = 260;
const SWAP_MS = 260 + 220;
const GAP = 10;
const OFFSET = 88;

const REST = "translate(0px, 0px) scale(1)";
const LEAVE = "translate(0px, -6px)";

/** A phrase is a line of text, or an array of words and icons. */
export type KineticPhrase = string | ReactNode[];

export type KineticDirection = "right" | "left";

type KineticBuildProps = {
  phrases?: KineticPhrase[];
  /** How long a complete phrase rests before it leaves, in ms. */
  interval?: number;
  speed?: number;
  /** Which side each new word comes in from. */
  direction?: KineticDirection;
  className?: string;
  style?: CSSProperties;
};

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function wordsOf(phrase: KineticPhrase): ReactNode[] {
  return typeof phrase === "string" ? phrase.split(" ") : phrase;
}

function Word({
  children,
  wordKey,
  index,
  offset,
  exiting,
  reduced,
}: {
  children: ReactNode;
  wordKey: string;
  index: number;
  offset: number;
  exiting: boolean;
  reduced: boolean;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);

  // Start before paint, so a new word never flashes at rest for one frame.
  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced || typeof el.animate !== "function") return;
    const anim = el.animate(
      [
        { filter: "blur(3.5px)", opacity: 0, transform: `translate(${offset}px, 0px) scale(0.992)` },
        { filter: "blur(0px)", opacity: 1, transform: REST },
      ],
      {
        duration: index === 0 ? FIRST_MS : PUSH_MS,
        easing: BUILD_EASE,
        fill: "backwards",
      },
    );
    return () => anim.cancel();
  }, [index, offset, reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !exiting || typeof el.animate !== "function") return;
    const anim = el.animate(
      [
        { filter: "blur(0px)", opacity: 1, transform: REST },
        { filter: "blur(2.5px)", opacity: 0, transform: LEAVE },
      ],
      { duration: EXIT_MS, easing: EXIT_EASE, fill: "forwards" },
    );
    return () => anim.cancel();
  }, [exiting, reduced]);

  return (
    <span ref={ref} data-word-key={wordKey} style={{ display: "inline-block" }}>
      {children}
    </span>
  );
}

/**
 * Apple keynote-style word-by-word build. Each new word enters from the side
 * with a soft blur and pushes the line, so the phrase locks centered. Then the
 * line lifts away and the next phrase starts. Words only move sideways.
 */
export function KineticBuild({
  phrases = ["Make it simple", "Make it useful", "Make it yours"],
  interval = 2500,
  speed = 1,
  direction = "right",
  className,
  style,
}: KineticBuildProps) {
  const list = useMemo(() => (phrases.length ? phrases : [""]), [phrases]);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [wordCount, setWordCount] = useState(1);
  const [exiting, setExiting] = useState(false);
  const [reduced, setReduced] = useState(false);
  const container = useRef<HTMLSpanElement | null>(null);
  const prevRects = useRef<Map<string, DOMRect>>(new Map());

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const words = useMemo(() => wordsOf(list[phraseIndex] ?? ""), [list, phraseIndex]);
  const rate = Math.max(0.2, speed);
  const step = PUSH_MS / rate;
  const hold = interval / rate;
  const offset = direction === "left" ? -OFFSET : OFFSET;

  useEffect(() => {
    if (!words.length) return;

    if (reduced) {
      setWordCount(words.length);
      setExiting(false);
      const timer = setTimeout(() => {
        setPhraseIndex((n) => (n + 1) % list.length);
      }, hold);
      return () => clearTimeout(timer);
    }

    setWordCount(1);
    setExiting(false);
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 1; i < words.length; i++) {
      timers.push(setTimeout(() => setWordCount(i + 1), i * step));
    }

    const totalBuild = (words.length - 1) * step + FIRST_MS / rate;
    timers.push(
      setTimeout(() => {
        setExiting(true);
        timers.push(
          setTimeout(() => {
            setPhraseIndex((n) => (n + 1) % list.length);
            setWordCount(1);
            setExiting(false);
          }, SWAP_MS / rate),
        );
      }, totalBuild + hold),
    );

    return () => timers.forEach(clearTimeout);
  }, [words, step, hold, rate, list.length, reduced]);

  const visible = reduced ? words : words.slice(0, wordCount);

  // Push reflow: measure the line before and after the update, then slide the
  // difference so the words before the new one move over instead of jumping.
  // Only the horizontal part is animated, so nothing ever moves up or down.
  useIsomorphicLayoutEffect(() => {
    const el = container.current;
    if (!el) return;
    const next = new Map<string, DOMRect>();

    for (const child of Array.from(el.children)) {
      const node = child as HTMLElement;
      const key = node.dataset.wordKey;
      if (!key) continue;
      const rect = node.getBoundingClientRect();
      next.set(key, rect);
      const prev = prevRects.current.get(key);
      if (reduced || !prev || typeof node.animate !== "function") continue;
      const dx = prev.left - rect.left;
      if (Math.abs(dx) < 0.5) continue;
      node.animate(
        [{ transform: `translate(${dx}px, 0px)` }, { transform: "translate(0px, 0px)" }],
        { duration: step, easing: BUILD_EASE },
      );
    }

    prevRects.current = next;
  });

  return (
    <span
      ref={container}
      aria-live="polite"
      className={`flex flex-nowrap items-baseline justify-center whitespace-nowrap ${className ?? ""}`.trim()}
      style={{ gap: GAP, ...style }}
    >
      {visible.map((word, i) => (
        <Word
          key={`${phraseIndex}-${i}`}
          wordKey={`${phraseIndex}-${i}`}
          index={i}
          offset={offset}
          exiting={exiting}
          reduced={reduced}
        >
          {word}
        </Word>
      ))}
    </span>
  );
}
