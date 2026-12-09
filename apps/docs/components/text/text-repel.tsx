"use client";

import { useEffect, useRef, type CSSProperties } from "react";

/** Push letters away, or pull them in. */
export type RepelMode = "repel" | "attract";

/** The axis a letter can move on. all keeps the free 2D push. */
export type RepelDirection = "all" | "left" | "right" | "top" | "bottom";

export type TextRepelProps = {
  text?: string;
  /** Distance where a letter starts to feel the cursor, in px. */
  radius?: number;
  /** Largest move at the closest point, in px. */
  strength?: number;
  /** Push away or pull in. */
  mode?: RepelMode;
  /** How hard the spring pulls a letter home. */
  stiffness?: number;
  /** How fast the spring stops; lower is bouncier. */
  damping?: number;
  /** Weight of a letter in the spring. */
  mass?: number;
  /** The axis letters may move on. */
  direction?: RepelDirection;
  className?: string;
  letterClassName?: string;
  style?: CSSProperties;
};

type Letter = {
  el: HTMLSpanElement;
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

function graphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Each letter sits on its own spring. When the cursor comes within the radius
 * the letter is pushed along a falloff curve, then the spring pulls it home with
 * a little overshoot. The tilt follows the sideways move.
 */
export function TextRepel({
  text = "Move your cursor here",
  radius = 120,
  strength = 45,
  mode = "repel",
  stiffness = 180,
  damping = 14,
  mass = 0.4,
  direction = "all",
  className,
  letterClassName,
  style,
}: TextRepelProps) {
  const container = useRef<HTMLDivElement>(null);
  const letters = useRef<Letter[]>([]);
  const pointer = useRef({ x: -9999, y: -9999 });
  const settings = useRef({ radius, strength, mode, stiffness, damping, mass, direction });
  settings.current = { radius, strength, mode, stiffness, damping, mass, direction };

  const parts = graphemes(text);

  useEffect(() => {
    const box = container.current;
    if (!box) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const measure = () => {
      const cr = box.getBoundingClientRect();
      letters.current = Array.from(box.querySelectorAll<HTMLSpanElement>("[data-repel-letter]")).map(
        (el) => {
          const lr = el.getBoundingClientRect();
          const saved = el.dataset.x ? Number(el.dataset.x) : 0;
          const savedY = el.dataset.y ? Number(el.dataset.y) : 0;
          return {
            el,
            ox: lr.left - cr.left - saved + lr.width / 2,
            oy: lr.top - cr.top - savedY + lr.height / 2,
            x: saved,
            y: savedY,
            vx: 0,
            vy: 0,
          };
        },
      );
    };

    measure();
    window.addEventListener("resize", measure);

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      const s = settings.current;

      for (const letter of letters.current) {
        const dx = letter.ox - pointer.current.x;
        const dy = letter.oy - pointer.current.y;
        const distance = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;

        if (distance < s.radius && distance > 0) {
          const force = (1 - distance / s.radius) ** 2 * s.strength;
          const dir = s.mode === "attract" ? -1 : 1;
          if (s.direction === "all") {
            const angle = Math.atan2(dy, dx);
            tx = Math.cos(angle) * force * dir;
            ty = Math.sin(angle) * force * dir;
          } else if (s.direction === "left") {
            tx = -force * dir;
          } else if (s.direction === "right") {
            tx = force * dir;
          } else if (s.direction === "top") {
            ty = -force * dir;
          } else {
            ty = force * dir;
          }
        }

        // Spring: a = (-k (x - target) - c v) / m, stepped by the frame time.
        const ax = (-s.stiffness * (letter.x - tx) - s.damping * letter.vx) / s.mass;
        const ay = (-s.stiffness * (letter.y - ty) - s.damping * letter.vy) / s.mass;
        letter.vx += ax * dt;
        letter.vy += ay * dt;
        letter.x += letter.vx * dt;
        letter.y += letter.vy * dt;

        if (Math.abs(letter.x) < 0.01 && Math.abs(letter.vx) < 0.01) {
          letter.x = 0;
          letter.vx = 0;
        }
        if (Math.abs(letter.y) < 0.01 && Math.abs(letter.vy) < 0.01) {
          letter.y = 0;
          letter.vy = 0;
        }

        letter.el.dataset.x = String(letter.x);
        letter.el.dataset.y = String(letter.y);
        letter.el.style.transform = `translate3d(${letter.x.toFixed(2)}px, ${letter.y.toFixed(2)}px, 0) rotate(${(letter.x * 0.3).toFixed(2)}deg)`;
      }
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", measure);
    };
  }, [text]);

  return (
    <div
      ref={container}
      data-text-repel=""
      aria-label={text}
      className={`inline-flex cursor-default flex-wrap items-center justify-center select-none ${className ?? ""}`.trim()}
      style={style}
      onPointerMove={(event) => {
        const rect = container.current?.getBoundingClientRect();
        if (!rect) return;
        pointer.current = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      }}
      onPointerLeave={() => {
        pointer.current = { x: -9999, y: -9999 };
      }}
    >
      {parts.map((letter, i) =>
        letter === " " ? (
          <span key={i} aria-hidden="true" style={{ display: "inline-block", whiteSpace: "pre" }}>
            {" "}
          </span>
        ) : (
          <span
            key={i}
            data-repel-letter=""
            aria-hidden="true"
            className={`inline-block whitespace-pre will-change-transform ${letterClassName ?? ""}`.trim()}
          >
            {letter}
          </span>
        ),
      )}
    </div>
  );
}

export default TextRepel;
