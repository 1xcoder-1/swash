"use client";

import { createElement, useEffect, useRef, useState, type CSSProperties, type ElementType } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { InlineIcon, plainText, spokenText, tokenizeLine, type IconName } from "./icons";

type Direction = "top" | "bottom" | "left" | "right" | "middle";

type TypewriterProps = {
  text?: string | string[];
  as?: ElementType;
  speed?: number;
  eraseSpeed?: number;
  pause?: number;
  delay?: number;
  loop?: boolean;
  humanize?: boolean;
  caret?: "bar" | "block" | "underscore" | "none";
  /** The edge each glyph arrives from, or leaves to. */
  from?: Direction;
  /** Type the text in, or take it back out. */
  mode?: "in" | "out";
  trigger?: "view" | "mount";
  className?: string;
  style?: CSSProperties;
};

type Glyph = { id: number; ch: string; icon?: IconName; leaving: boolean; delay: number };

/** Where a glyph starts, or ends, away from its place. */
const shift = (from: Direction) => {
  if (from === "top") return { "--gx": "0em", "--gy": "-0.34em", "--gs": "1" };
  if (from === "bottom") return { "--gx": "0em", "--gy": "0.34em", "--gs": "1" };
  if (from === "left") return { "--gx": "-0.36em", "--gy": "0em", "--gs": "1" };
  if (from === "right") return { "--gx": "0.36em", "--gy": "0em", "--gs": "1" };
  return { "--gx": "0em", "--gy": "0em", "--gs": "1" };
};

/** The caret box, in em from the baseline. It never changes the layout. */
const CARET: Record<string, { w: number; h: number; y: number; o?: number }> = {
  bar: { w: 0.085, h: 1.05, y: -0.14 },
  block: { w: 0.55, h: 1.05, y: -0.14, o: 0.75 },
  underscore: { w: 0.5, h: 0.09, y: -0.16 },
};

/** Keep words whole: only spaces can start a new line. */
const group = (glyphs: Glyph[]) => {
  const groups: { key: string; space: boolean; glyphs: Glyph[] }[] = [];
  let word: Glyph[] = [];
  const flush = () => {
    if (word.length) groups.push({ key: `${word[0].id}w`, space: false, glyphs: word });
    word = [];
  };
  for (const g of glyphs) {
    if (g.ch === " ") {
      flush();
      groups.push({ key: `${g.id}s`, space: true, glyphs: [g] });
    } else {
      word.push(g);
    }
  }
  flush();
  return groups;
};

export function Typewriter({
  text = "",
  as = "p",
  speed = 55,
  eraseSpeed = 28,
  pause = 1400,
  delay = 0,
  loop = true,
  humanize = true,
  caret = "bar",
  from = "middle",
  mode = "in",
  trigger = "view",
  className,
  style,
}: TypewriterProps) {
  // A string can hold its own lines, marked by \n.
  const lines = Array.isArray(text) ? text : text.split("\n");
  const linesRef = useRef(lines);
  linesRef.current = lines;
  const textKey = lines.join("\u0000");
  const { ref, inView } = useInView<HTMLElement>(true);
  const reduced = useReducedMotion();
  const started = trigger === "mount" ? true : inView;

  const [glyphs, setGlyphs] = useState<Glyph[]>([]);
  const [typing, setTyping] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setGlyphs([]);
    setTyping(false);
    setDone(false);
  }, [textKey]);

  useEffect(() => {
    if (!started) return;
    const lines = linesRef.current;
    if (!lines.length) return;

    if (reduced) {
      setGlyphs(
        tokenizeLine(lines[0] ?? "").map((token, i) => ({
          id: i + 1,
          ch: token.kind === "char" ? token.ch : "",
          icon: token.kind === "icon" ? token.name : undefined,
          leaving: false,
          delay: 0,
        })),
      );
      setTyping(false);
      setDone(true);
      return;
    }

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout>;
    let nextId = 1;
    let list: Glyph[] = [];
    let li = 0;
    let phase: "type" | "erase" | "leave" = "type";

    const commit = () => setGlyphs(list.map((g) => ({ ...g })));

    const tick = () => {
      if (cancelled) return;
      const chars = tokenizeLine(lines[li] ?? "");

      // An empty line has nothing to type or erase; stop instead of spinning.
      if (!chars.length) {
        setTyping(false);
        setDone(true);
        return;
      }

      if (phase === "type") {
        if (list.length < chars.length) {
          const token = chars[list.length];
          const ch = token.kind === "char" ? token.ch : "";
          list = [
            ...list,
            { id: nextId++, ch, icon: token.kind === "icon" ? token.name : undefined, leaving: false, delay: 0 },
          ];
          setTyping(true);
          commit();
          const beat = /[.,!?;:]/.test(ch) ? speed * 2.2 : 0;
          // A steady, soft rhythm instead of pure random gaps.
          const swing = Math.sin(list.length * 1.7) * 0.12 + 0.12;
          const jitter = humanize ? swing * speed * 0.8 : 0;
          timer = setTimeout(tick, Math.max(8, Math.round(speed + beat + jitter)));
          return;
        }
        setTyping(false);
        timer = setTimeout(() => {
          if (cancelled) return;
          // Keep going for more lines, or when the loop is on.
          if (mode === "out" || loop || li + 1 < lines.length) {
            phase = mode === "out" ? "leave" : "erase";
            tick();
            return;
          }
          setDone(true);
        }, pause);
        return;
      }

      if (phase === "leave") {
        if (list.length) {
          list = list.map((g, i) => ({ ...g, leaving: true, delay: (i * eraseSpeed) / 1000 }));
          commit();
          timer = setTimeout(() => {
            if (cancelled) return;
            list = [];
            commit();
            if (li + 1 >= lines.length && !loop) {
              setTyping(false);
              setDone(true);
              return;
            }
            li = (li + 1) % lines.length;
            phase = "type";
            timer = setTimeout(tick, 170);
          }, (list.length - 1) * eraseSpeed + Math.round(Math.min(320, Math.max(170, eraseSpeed * 6))) + 80);
          return;
        }
        if (li + 1 >= lines.length && !loop) {
          setTyping(false);
          setDone(true);
          return;
        }
        li = (li + 1) % lines.length;
        phase = "type";
        timer = setTimeout(tick, 170);
        return;
      }

      // erase
      if (list.length > 0) {
        list = list.slice(0, -1);
        setTyping(true);
        commit();
        timer = setTimeout(tick, eraseSpeed);
        return;
      }
      if (li + 1 >= lines.length && !loop) {
        setTyping(false);
        setDone(true);
        return;
      }
      li = (li + 1) % lines.length;
      phase = "type";
      timer = setTimeout(tick, 130);
    };

    timer = setTimeout(tick, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [started, reduced, textKey, speed, eraseSpeed, pause, delay, loop, humanize, mode]);

  const longest = lines.reduce((a, b) => (tokenizeLine(b).length > tokenizeLine(a).length ? b : a), "");
  const enterMs = Math.round(Math.min(340, Math.max(170, speed * 4.2)));
  const leaveMs = Math.round(Math.min(320, Math.max(150, eraseSpeed * 6)));
  const vars = shift(from);
  const groups = group(glyphs);

  return createElement(
    as,
    {
      ref,
      "aria-label": lines.map((line) => spokenText(line).trim()).filter(Boolean).join(" "),
      className: `relative block ${className ?? ""}`.trim(),
      style,
    },
    <span aria-hidden="true" className="invisible block">
      {plainText(longest) || "\u00a0"}
    </span>,
    <span className="absolute inset-0">
      <span aria-hidden="true">
        <span className="relative">
          {groups.map((grp) =>
            grp.space ? (
              <span key={grp.key}> </span>
            ) : (
              <span key={grp.key} className="inline-block">
                {grp.glyphs.map((g) => (
                  <span
                    key={g.id}
                    className="inline-block"
                    style={
                      {
                        ...vars,
                        animation: g.leaving
                          ? `glyph-out ${leaveMs}ms cubic-bezier(0.55,0,0.78,0.2) ${g.delay}s both`
                          : mode === "in"
                            ? `glyph-in ${enterMs}ms cubic-bezier(0.16,1,0.3,1) both`
                            : undefined,
                      } as CSSProperties
                    }
                  >
                    {g.icon ? <InlineIcon name={g.icon} /> : g.ch}
                  </span>
                ))}
              </span>
            ),
          )}
          {caret !== "none" ? (
            <span className="relative inline-block h-0 w-0 align-baseline">
              <span
                className={`pointer-events-none absolute bg-current transition-opacity duration-700 ease-out ${
                  done ? "opacity-0" : typing ? "animate-none opacity-100" : "animate-caret"
                }`}
                style={{
                  left: "0.06em",
                  bottom: `${CARET[caret].y}em`,
                  width: `${CARET[caret].w}em`,
                  height: `${CARET[caret].h}em`,
                  opacity: CARET[caret].o,
                }}
              />
            </span>
          ) : null}
        </span>
      </span>
    </span>,
  );
}
