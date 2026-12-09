"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

type Idle = "none" | "wave" | "pulse";

export type TextPressureProps = {
  text?: string;
  width?: boolean;
  weight?: boolean;
  italic?: boolean;
  alpha?: boolean;
  radius?: number;
  smoothing?: number;
  idle?: Idle;
  idleSpeed?: number;
  clickRipple?: boolean;
  pressureColor?: string;
  stroke?: boolean;
  strokeColor?: string;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
};

const RIPPLE_LIFE = 1.3;
const MAX_RIPPLES = 6;
const WAVE_PERIOD = 3.2;
const PULSE_PERIOD = 2.8;
const PULSE_DEPTH = 0.42;

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.sqrt((b.x - a.x) ** 2 + (b.y - a.y) ** 2);

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const idlePressure = (mode: Idle, position: number, clock: number, spread: number) => {
  if (mode === "wave") {
    const crest = 0.5 + 0.5 * Math.cos(Math.PI * 2 * (position / spread - clock / WAVE_PERIOD));
    return crest * crest;
  }
  if (mode === "pulse") {
    const lag = Math.abs(position - 0.5) * 0.4;
    const breath = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (clock / PULSE_PERIOD - lag));
    return PULSE_DEPTH * breath * breath * (3 - 2 * breath);
  }
  return 0;
};

type Ripple = { x: number; y: number; start: number };

const ripplePressure = (ripples: Ripple[], point: { x: number; y: number }, now: number, span: number) => {
  const band = Math.max(span * 0.14, 32);
  let total = 0;
  for (const ripple of ripples) {
    const age = (now - ripple.start) / 1000;
    if (age <= 0 || age >= RIPPLE_LIFE) continue;
    const offset = (dist(ripple, point) - age * span * 1.25) / band;
    if (offset <= -1 || offset >= 1) continue;
    const fade = 1 - age / RIPPLE_LIFE;
    const swell = (1 - offset * offset) ** 2 * fade * fade * Math.min(1, age / 0.06);
    total = 1 - (1 - total) * (1 - swell);
  }
  return total;
};

/**
 * Each letter reads the distance to the pointer and answers with width and
 * weight, so the line swells under the cursor like a soft weight.
 */
export function TextPressure({
  text = "Compressa",
  width = true,
  weight = true,
  italic = true,
  alpha = false,
  radius = 0.5,
  smoothing = 0.5,
  idle = "none",
  idleSpeed = 1,
  clickRipple = true,
  pressureColor = "",
  stroke = false,
  strokeColor = "#ff0000",
  strokeWidth = 3,
  className,
  style,
}: TextPressureProps) {
  const container = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const spans = useRef<(HTMLSpanElement | null)[]>([]);
  const wakeRef = useRef<(() => void) | null>(null);
  const visibleRef = useRef(true);
  const ripplesRef = useRef<Ripple[]>([]);
  const options = useRef({ radius, smoothing, idle, idleSpeed, width, weight, italic, alpha, pressureColor });
  options.current = { radius, smoothing, idle, idleSpeed, width, weight, italic, alpha, pressureColor };
  const pointer = useRef({ x: 0, y: 0 });
  const cursor = useRef({ x: 0, y: 0, seen: false });
  const [fontSize, setFontSize] = useState(24);
  const [scaleY, setScaleY] = useState(1);
  const chars = Array.from(text);

  useEffect(() => {
    const box = container.current;
    const track = (x: number, y: number) => {
      cursor.current = { x, y, seen: true };
      wakeRef.current?.();
    };
    const onMove = (event: MouseEvent) => track(event.clientX, event.clientY);
    const onTouch = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (touch) track(touch.clientX, touch.clientY);
    };
    const onLeave = () => {
      cursor.current.seen = false;
      wakeRef.current?.();
    };
    const onPress = (event: PointerEvent) => {
      if (!options.current.idle && false) return;
      const list = ripplesRef.current;
      list.push({ x: event.clientX, y: event.clientY, start: performance.now() });
      if (list.length > MAX_RIPPLES) list.shift();
      wakeRef.current?.();
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onLeave);
    document.documentElement.addEventListener("mouseleave", onLeave);
    box?.addEventListener("pointerdown", onPress);

    if (box) {
      const rect = box.getBoundingClientRect();
      pointer.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      cursor.current = { ...pointer.current, seen: false };
    }

    const observer = new IntersectionObserver(([entry]) => {
      visibleRef.current = entry.isIntersecting;
      if (entry.isIntersecting) wakeRef.current?.();
    });
    if (box) observer.observe(box);

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onLeave);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      box?.removeEventListener("pointerdown", onPress);
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const box = container.current;
    if (!box) return;
    const resize = () => {
      const rect = box.getBoundingClientRect();
      const next = Math.max(rect.width / Math.max(1, chars.length / 2), 24);
      setFontSize(next);
      setScaleY(1);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    return () => observer.disconnect();
  }, [chars.length]);

  useEffect(() => {
    const heading = title.current;
    const box = container.current;
    if (!heading || !box) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const applied: (string | null)[] = [];
    let raf = 0;
    let last = 0;
    let idleFrames = 0;
    let clock = 0;
    let engage = options.current.idle === "wave" || options.current.idle === "pulse" ? 0 : 1;

    const tick = (now: number) => {
      raf = 0;
      const elapsed = last ? Math.min(now - last, 64) : 1000 / 60;
      last = now;
      const opt = options.current;
      const idleMode: Idle = (opt.idle === "wave" || opt.idle === "pulse") && !reduce?.matches ? opt.idle : "none";
      const lag = 1000 * opt.smoothing * opt.smoothing;
      const follow = lag > 1 ? 1 - Math.exp(-elapsed / lag) : 1;
      pointer.current.x += (cursor.current.x - pointer.current.x) * follow;
      pointer.current.y += (cursor.current.y - pointer.current.y) * follow;

      let present = 1;
      if (idleMode !== "none") {
        const rect = box.getBoundingClientRect();
        const inside =
          cursor.current.x >= rect.left &&
          cursor.current.x <= rect.right &&
          cursor.current.y >= rect.top &&
          cursor.current.y <= rect.bottom;
        present = cursor.current.seen && inside ? 1 : 0;
      }
      engage += (present - engage) * (1 - Math.exp(-elapsed / 320));
      if (Math.abs(present - engage) < 0.002) engage = present;
      const idling = idleMode !== "none" && engage < 1;
      if (idling) clock += (elapsed / 1000) * opt.idleSpeed;

      const ripples = ripplesRef.current;
      while (ripples.length && now - ripples[0].start > RIPPLE_LIFE * 1000) ripples.shift();

      const rect = heading.getBoundingClientRect();
      const maxDist = Math.max(rect.width * opt.radius, 1);
      const spread = Math.max(opt.radius * 2, 0.2);
      let changed = false;

      spans.current.forEach((span, i) => {
        if (!span) return;
        const r = span.getBoundingClientRect();
        const center = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
        let pressure = clamp01(1 - dist(pointer.current, center) / maxDist);
        if (idling) {
          const position = (center.x - rect.left) / Math.max(rect.width, 1);
          const resting = idlePressure(idleMode, position, clock, spread);
          pressure = resting + (pressure - resting) * engage;
        }
        if (ripples.length) {
          const swell = ripplePressure(ripples, center, now, rect.width);
          pressure = 1 - (1 - pressure) * (1 - swell);
        }
        const wdth = opt.width ? Math.floor(5 + 200 * pressure) : 100;
        const wght = opt.weight ? Math.floor(100 + 900 * pressure) : 400;
        const italVal = opt.italic ? pressure.toFixed(2) : "0";
        const tint = Math.round((1 - (1 - pressure) ** 2) * 100);
        const settings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`;
        if (applied[i] === settings) return;
        applied[i] = settings;
        span.style.fontVariationSettings = settings;
        span.style.opacity = opt.alpha ? pressure.toFixed(2) : "1";
        span.style.color = opt.pressureColor
          ? `color-mix(in oklab, ${opt.pressureColor} ${tint}%, currentColor)`
          : "";
        changed = true;
      });

      const moving = Math.abs(cursor.current.x - pointer.current.x) > 0.1 || Math.abs(cursor.current.y - pointer.current.y) > 0.1;
      const animating = moving || idling || engage !== present || ripples.length > 0;
      idleFrames = animating ? 0 : idleFrames + 1;
      if (animating || (changed && idleFrames < 60)) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    wakeRef.current = () => {
      if (!raf && visibleRef.current) raf = requestAnimationFrame(tick);
    };
    wakeRef.current();
    return () => {
      cancelAnimationFrame(raf);
      wakeRef.current = null;
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  }, [fontSize, text]);

  return (
    <div ref={container} className={`relative w-full ${className ?? ""}`.trim()} style={style}>
      <h1
        ref={title}
        aria-label={text}
        className={`m-0 w-full text-center font-[100] uppercase select-none ${stroke ? "tp-stroke" : ""}`.trim()}
        style={
          {
            fontSize,
            lineHeight: 1,
            transform: `scale(1, ${scaleY})`,
            transformOrigin: "center top",
            whiteSpace: "nowrap",
            fontVariationSettings: "'wght' 100, 'wdth' 100",
            "--tp-stroke": `${strokeWidth}px ${strokeColor}`,
          } as CSSProperties
        }
      >
        {chars.map((char, i) => (
          <span
            key={i}
            ref={(node) => {
              spans.current[i] = node;
            }}
            data-char={char}
            aria-hidden="true"
            className="tp-char inline-block"
          >
            {char}
          </span>
        ))}
      </h1>
      <style>{`
        .tp-char { position: relative; }
        .tp-stroke .tp-char::after {
          content: attr(data-char); position: absolute; left: 0; top: 0; color: transparent; z-index: -1;
          -webkit-text-stroke: var(--tp-stroke);
        }
        .tp-stroke .tp-char { color: transparent; }
      `}</style>
    </div>
  );
}

export default TextPressure;
