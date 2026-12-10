"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type TypeEffect = "none" | "fade" | "blur" | "rise";

export type TextTypeProps = {
  text: string | string[];
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  deleteMode?: "backspace" | "select";
  loop?: boolean;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorCharacter?: string;
  cursorBlinkDuration?: number;
  typeEffect?: TypeEffect;
  startOnVisible?: boolean;
  className?: string;
  style?: CSSProperties;
};

const EFFECTS: Record<Exclude<TypeEffect, "none">, { keyframes: Keyframe[]; options: KeyframeAnimationOptions }> = {
  fade: { keyframes: [{ opacity: 0 }, { opacity: 1 }], options: { duration: 360, easing: "cubic-bezier(0.25, 1, 0.5, 1)" } },
  blur: {
    keyframes: [
      { opacity: 0, filter: "blur(0.3em)" },
      { opacity: 1, filter: "blur(0em)" },
    ],
    options: { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  },
  rise: {
    keyframes: [
      { opacity: 0, transform: "translateY(0.6em)" },
      { opacity: 1, transform: "translateY(0em)" },
    ],
    options: { duration: 480, easing: "cubic-bezier(0.34, 1.4, 0.64, 1)" },
  },
};

const graphemes = (value: string) => {
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(value), (part) => part.segment);
  }
  return Array.from(value);
};

/**
 * Types a sentence one character at a time, waits, deletes it and moves to the
 * next one. The cursor blinks, and each new character can fade, blur or rise.
 */
export function TextType({
  text,
  typingSpeed = 50,
  initialDelay = 0,
  pauseDuration = 2000,
  deletingSpeed = 30,
  deleteMode = "backspace",
  loop = true,
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorCharacter = "|",
  cursorBlinkDuration = 0.5,
  typeEffect = "none",
  startOnVisible = false,
  className,
  style,
}: TextTypeProps) {
  const lines = Array.isArray(text) ? text : [text];
  const key = lines.join("\u0000");
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(0);
  const [selected, setSelected] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [visible, setVisible] = useState(!startOnVisible);
  const root = useRef<HTMLSpanElement>(null);

  const chars = graphemes(lines[index % lines.length] ?? "");
  const total = chars.length;
  const shown = Math.min(count, total);

  useEffect(() => {
    if (!startOnVisible || !root.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.1 },
    );
    observer.observe(root.current);
    return () => observer.disconnect();
  }, [startOnVisible]);

  useEffect(() => {
    if (!visible) return;
    let timer = 0;
    const wait = (ms: number, next: () => void) => {
      timer = window.setTimeout(next, ms);
    };

    if (!deleting) {
      if (shown < total) {
        const lead = shown === 0 ? initialDelay : 0;
        wait(lead + typingSpeed, () => setCount(shown + 1));
      } else if (loop || index < lines.length - 1) {
        wait(pauseDuration, () => setDeleting(true));
      }
    } else if (shown > 0) {
      if (deleteMode === "select") {
        if (selected < shown) wait(deletingSpeed, () => setSelected(selected + 1));
        else
          wait(Math.max(160, deletingSpeed * 8), () => {
            setSelected(0);
            setCount(0);
          });
      } else {
        wait(deletingSpeed, () => setCount(shown - 1));
      }
    } else {
      setSelected(0);
      setDeleting(false);
      setIndex((current) => (current + 1) % lines.length);
    }
    return () => window.clearTimeout(timer);
  }, [visible, deleting, shown, total, selected, index, lines.length, loop, deletingSpeed, deleteMode, pauseDuration, initialDelay, typingSpeed]);

  const marked = Math.min(selected, shown);

  return (
    <span ref={root} className={`relative inline-block whitespace-pre-wrap ${className ?? ""}`.trim()} style={style}>
      <span aria-hidden="true" className="whitespace-pre-wrap">
        {chars.slice(0, shown).map((char, i) => (
          <span
            key={`${i}-${char}`}
            ref={(node) => {
              const effect = typeEffect === "none" ? null : EFFECTS[typeEffect];
              if (node && effect && typeof node.animate === "function") node.animate(effect.keyframes, effect.options);
            }}
            className={
              i >= shown - marked ? "relative bg-[color-mix(in_oklab,currentColor_25%,transparent)]" : "relative"
            }
          >
            {char}
          </span>
        ))}
        {showCursor && (
          <span
            ref={(node) => {
              if (!node || typeof node.animate !== "function" || cursorBlinkDuration <= 0) return;
              node.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], {
                duration: cursorBlinkDuration * 2000 + 400,
                iterations: Infinity,
                easing: "ease-in-out",
              });
            }}
            className={`ml-[0.12em] inline-block transition-opacity ${hideCursorWhileTyping && shown < total ? "opacity-0" : ""}`}
          >
            {cursorCharacter}
          </span>
        )}
      </span>
      <span className="sr-only">{lines.join(" ")}</span>
    </span>
  );
}

export default TextType;
