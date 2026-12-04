"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Mode = "slices" | "rgb" | "scan" | "noise";
type Trigger = "always" | "hover" | "click";

export type GlitchTextProps = {
  text?: string;
  speed?: number;
  intensity?: number;
  offset?: number;
  mode?: Mode;
  trigger?: Trigger;
  enableShadows?: boolean;
  shadowColors?: [string, string];
  skew?: number;
  flicker?: boolean;
  burstDuration?: number;
  fontSize?: number;
  className?: string;
  style?: CSSProperties;
};

const MODES: Mode[] = ["slices", "rgb", "scan", "noise"];
const GLYPHS = "#%&@$?<>/\\=+*~^!";
const SLICE_STOPS = [
  [20, 50], [10, 60], [15, 55], [25, 35], [30, 40], [40, 20], [10, 60], [15, 55], [25, 35], [30, 40], [20, 50],
  [10, 60], [15, 55], [25, 35], [30, 40], [40, 20], [20, 50], [10, 60], [15, 55], [25, 35], [30, 40],
];

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const bandAt = (u: number) => {
  const x = clamp(u, 0, 1) * (SLICE_STOPS.length - 1);
  const i = Math.min(SLICE_STOPS.length - 2, Math.floor(x));
  const f = x - i;
  const [t0, b0] = SLICE_STOPS[i];
  const [t1, b1] = SLICE_STOPS[i + 1];
  return [t0 + (t1 - t0) * f, b0 + (b1 - b0) * f] as [number, number];
};

const pingPong = (time: number, period: number) => {
  const p = (time / period) % 2;
  return p < 1 ? 1 - p : p - 1;
};

const fitBand = (top: number, bottom: number): [number, number] => {
  const t = clamp(top, 0, 100);
  const b = clamp(bottom, 0, 100);
  return t + b >= 100 ? [0, 100] : [t, b];
};

type Event = {
  until: number;
  aTop: number;
  aHeight: number;
  bTop: number;
  bHeight: number;
  ax: number;
  bx: number;
  ay: number;
  by: number;
  skew: number;
  fresh: boolean;
};

const makeEvent = (now: number, ms: number): Event => {
  const r = Math.random;
  const sign = () => (r() < 0.5 ? -1 : 1);
  return {
    until: now + ms * (1 + Math.floor(r() * 3)),
    aTop: r() * 80,
    aHeight: 5 + r() * 22,
    bTop: r() * 85,
    bHeight: 3 + r() * 14,
    ax: sign() * (1.3 + r() * 1.5),
    bx: sign() * (1.1 + r() * 1.2),
    ay: (r() - 0.5) * 0.5,
    by: (r() - 0.5) * 0.5,
    skew: sign() * (0.4 + r() * 0.6),
    fresh: true,
  };
};

const stepLength = (speed: number) => 70 * Math.sqrt(Math.max(0.05, speed) / 0.5);

const CSS = `
.sw-glitch { --sw-a-top: 0%; --sw-a-bottom: 100%; --sw-b-top: 0%; --sw-b-bottom: 100%; --sw-alpha: 1; --sw-skew: 0deg; }
.sw-glitch { position: relative; margin: 0; white-space: nowrap; user-select: none; cursor: pointer; }
.sw-glitch__text {
  display: block; opacity: var(--sw-alpha); transform: skewX(var(--sw-skew)); transform-origin: 0 50%;
  -webkit-mask-image: linear-gradient(#000 var(--sw-a-top), transparent var(--sw-a-top), transparent calc(100% - var(--sw-a-bottom)), #000 calc(100% - var(--sw-a-bottom))), linear-gradient(#000 var(--sw-b-top), transparent var(--sw-b-top), transparent calc(100% - var(--sw-b-bottom)), #000 calc(100% - var(--sw-b-bottom)));
  mask-image: linear-gradient(#000 var(--sw-a-top), transparent var(--sw-a-top), transparent calc(100% - var(--sw-a-bottom)), #000 calc(100% - var(--sw-a-bottom))), linear-gradient(#000 var(--sw-b-top), transparent var(--sw-b-top), transparent calc(100% - var(--sw-b-bottom)), #000 calc(100% - var(--sw-b-bottom)));
  mask-composite: intersect; -webkit-mask-composite: source-in;
}
.sw-glitch__slice { position: absolute; inset: 0; overflow: hidden; pointer-events: none; opacity: var(--sw-alpha); transform-origin: 0 50%; }
.sw-glitch__slice--a { text-shadow: var(--sw-a-shadow, none); clip-path: inset(var(--sw-a-top) 0 var(--sw-a-bottom) 0); transform: translate3d(var(--sw-a-x, 0px), var(--sw-a-y, 0px), 0) skewX(var(--sw-skew)); }
.sw-glitch__slice--b { text-shadow: var(--sw-b-shadow, none); clip-path: inset(var(--sw-b-top) 0 var(--sw-b-bottom) 0); transform: translate3d(var(--sw-b-x, 0px), var(--sw-b-y, 0px), 0) skewX(var(--sw-skew)); }
.sw-glitch--rgb .sw-glitch__text { position: relative; z-index: 1; mask-image: none; -webkit-mask-image: none; }
.sw-glitch--rgb .sw-glitch__slice { clip-path: none; text-shadow: none; mask-image: none; -webkit-mask-image: none; opacity: calc(var(--sw-alpha) * 0.9); }
.sw-glitch--rgb .sw-glitch__slice--a { color: var(--sw-color-a); }
.sw-glitch--rgb .sw-glitch__slice--b { color: var(--sw-color-b); }
.sw-glitch--noise .sw-glitch__slice { display: none; }
.sw-glitch__char { position: relative; }
.sw-glitch__char[data-glyph] { visibility: hidden; }
.sw-glitch__char::after { content: attr(data-glyph); position: absolute; inset: 0; overflow: hidden; visibility: visible; text-align: center; color: var(--sw-glyph, currentColor); }
.sw-glitch__sr, .sw-shuffle__sr { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0,0,0,0); white-space: nowrap; }
`;

/**
 * The word tears into slices for a moment: bands jump sideways, copies separate
 * in red and cyan, and letters swap for noise glyphs on a fast random clock.
 */
export function GlitchText({
  text = "Glitch text",
  speed = 0.5,
  intensity = 0.5,
  offset = 10,
  mode = "slices",
  trigger = "always",
  enableShadows = true,
  shadowColors = ["#ff2d55", "#00e5ff"],
  skew = 0,
  flicker = false,
  burstDuration = 0.6,
  fontSize,
  className,
  style,
}: GlitchTextProps) {
  const root = useRef<HTMLDivElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const settings = useRef({ speed, offset, intensity, skew, flicker, enableShadows, shadowColors, burstDuration });
  settings.current = { speed, offset, intensity, skew, flicker, enableShadows, shadowColors, burstDuration };
  const safeMode: Mode = MODES.includes(mode) ? mode : "slices";
  const chars = safeMode === "noise" ? Array.from(text) : null;
  const charCount = chars?.length ?? 0;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches);
    const cells = charRefs.current.slice(0, charCount).filter((cell): cell is HTMLSpanElement => Boolean(cell));
    const written: Record<string, string> = {};
    const swaps = new Map<number, number>();
    let raf = 0;
    let last = 0;
    let clock = 0;
    let visible = true;
    let hovering = false;
    let burstStart = 0;
    let burstEnd = 0;
    let nextStep = 0;
    let event: Event | null = null;
    let alpha = 1;
    let jitter = [1, 1, 0, 0];

    const write = (name: string, value: string) => {
      if (written[name] === value) return;
      written[name] = value;
      el.style.setProperty(name, value);
    };

    const rest = () => {
      write("--sw-a-top", "0%");
      write("--sw-a-bottom", "100%");
      write("--sw-b-top", "0%");
      write("--sw-b-bottom", "100%");
      write("--sw-a-x", "0px");
      write("--sw-a-y", "0px");
      write("--sw-b-x", "0px");
      write("--sw-b-y", "0px");
      write("--sw-a-shadow", "none");
      write("--sw-b-shadow", "none");
      write("--sw-skew", "0deg");
      write("--sw-alpha", "1");
      swaps.forEach((_, i) => cells[i]?.removeAttribute("data-glyph"));
      swaps.clear();
      event = null;
    };

    const isActive = (now: number) =>
      !reduce && visible && (trigger === "always" || (trigger === "hover" && hovering) || now < burstEnd);

    const swap = (i: number, now: number, ms: number, s: typeof settings.current) => {
      const cell = cells[i];
      if (!cell || cell.textContent === " ") return;
      cell.setAttribute("data-glyph", GLYPHS[Math.floor(Math.random() * GLYPHS.length)]);
      cell.style.setProperty("--sw-glyph", s.enableShadows ? s.shadowColors[i % 2] : "currentColor");
      swaps.set(i, now + ms * (1 + Math.floor(Math.random() * 3)));
    };

    const step = (now: number, s: typeof settings.current, power: number) => {
      const ms = stepLength(s.speed);
      if (event && now >= event.until) event = null;
      if (!event && Math.random() < power * power * 0.35) event = makeEvent(now, ms);
      jitter = [0.6 + Math.random() * 0.8, 0.6 + Math.random() * 0.8, Math.random() * 2 - 1, Math.random() * 2 - 1];
      alpha = s.flicker && Math.random() < 0.04 + 0.16 * power ? 0.45 + Math.random() * 0.35 : 1;

      if (cells.length) {
        swaps.forEach((until, i) => {
          if (now < until) return;
          cells[i]?.removeAttribute("data-glyph");
          swaps.delete(i);
        });
        const chance = 0.01 + 0.16 * power * power;
        cells.forEach((_, i) => {
          if (Math.random() < (swaps.has(i) ? 0.35 : chance)) swap(i, now, ms, s);
        });
        if (event?.fresh) {
          const start = Math.floor(Math.random() * cells.length);
          const run = 2 + Math.floor(Math.random() * 3);
          for (let k = 0; k < run; k++) swap((start + k) % cells.length, now, ms, s);
        }
      }
      if (event) event.fresh = false;
      nextStep = now + ms * (0.7 + Math.random() * 0.6);
    };

    const frame = (now: number) => {
      raf = 0;
      if (!isActive(now)) {
        rest();
        last = 0;
        return;
      }
      const s = settings.current;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock += dt;

      const bursting = now < burstEnd;
      const burstLeft = bursting ? 1 - ((now - burstStart) / Math.max(1, burstEnd - burstStart)) * 0.55 : 0;
      const power = Math.max(clamp(s.intensity, 0, 1), burstLeft);
      if (now >= nextStep) step(now, s, power);

      const live = event && now < event.until ? event : null;
      const scale = 0.4 + 1.2 * power;
      const off = Math.max(0, s.offset);
      const pace = Math.max(0.05, s.speed);
      let a: [number, number] = [0, 100];
      let b: [number, number] = [0, 100];
      let ax = 0;
      let ay = 0;
      let bx = 0;
      let by = 0;

      if (safeMode === "slices") {
        a = bandAt(pingPong(clock, 3 * pace));
        b = bandAt(pingPong(clock, 2 * pace));
        ax = off * scale;
        bx = -off * scale;
        if (live) {
          a = [live.aTop, 100 - live.aTop - live.aHeight];
          b = [live.bTop, 100 - live.bTop - live.bHeight];
          ax = off * scale * live.ax;
          bx = off * scale * live.bx;
          ay = off * live.ay;
          by = off * live.by;
        }
      } else if (safeMode === "rgb") {
        const spread = off * (0.22 + 0.45 * power);
        ax = spread * jitter[0];
        bx = -spread * jitter[1];
        ay = off * 0.06 * jitter[2];
        by = off * 0.06 * jitter[3];
        if (live) {
          ax = off * scale * Math.abs(live.ax);
          bx = -off * scale * Math.abs(live.bx);
          ay = off * live.ay;
          by = off * live.by;
        }
      } else if (safeMode === "scan") {
        const pass = 2.4 * pace;
        const cycle = pass * (1 + (1 - power) * 1.2);
        const local = clock % cycle;
        const height = 9 + 9 * power;
        if (local < pass) {
          const dir = Math.floor(clock / cycle) % 2 ? -1 : 1;
          const center = -height + (local / pass) * (100 + 2 * height);
          const trail = center - height * 1.5;
          const thin = height * 0.35;
          a = [center - height / 2, 100 - (center + height / 2)];
          b = [trail - thin / 2, 100 - (trail + thin / 2)];
          ax = off * scale * 1.5 * dir * (0.75 + 0.25 * Math.sin(clock * 23));
          bx = -ax * 0.5;
        }
        if (live) {
          b = [live.bTop, 100 - live.bTop - live.bHeight];
          bx = off * scale * live.bx * 1.4;
        }
      }

      a = fitBand(a[0], a[1]);
      b = fitBand(b[0], b[1]);
      const shadows = s.enableShadows && safeMode !== "rgb";

      write("--sw-a-top", `${a[0].toFixed(2)}%`);
      write("--sw-a-bottom", `${a[1].toFixed(2)}%`);
      write("--sw-b-top", `${b[0].toFixed(2)}%`);
      write("--sw-b-bottom", `${b[1].toFixed(2)}%`);
      write("--sw-a-x", `${ax.toFixed(2)}px`);
      write("--sw-a-y", `${ay.toFixed(2)}px`);
      write("--sw-b-x", `${bx.toFixed(2)}px`);
      write("--sw-b-y", `${by.toFixed(2)}px`);
      write("--sw-a-shadow", shadows ? `${(-ax / 2).toFixed(2)}px 0 ${s.shadowColors[0]}` : "none");
      write("--sw-b-shadow", shadows ? `${(-bx / 2).toFixed(2)}px 0 ${s.shadowColors[1]}` : "none");
      write("--sw-skew", `${(live ? s.skew * live.skew : 0).toFixed(2)}deg`);
      write("--sw-alpha", alpha.toFixed(2));
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (raf || !isActive(performance.now())) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const onEnter = () => {
      hovering = true;
      wake();
    };
    const onLeave = () => {
      hovering = false;
    };
    const onClick = () => {
      const now = performance.now();
      burstStart = now;
      burstEnd = now + Math.max(0.1, settings.current.burstDuration) * 1000;
      event = makeEvent(now, stepLength(settings.current.speed));
      nextStep = now;
      wake();
    };

    if (trigger === "hover") {
      el.addEventListener("pointerenter", onEnter);
      el.addEventListener("pointerleave", onLeave);
    }
    if (trigger === "click") el.addEventListener("click", onClick);

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) wake();
          })
        : null;
    observer?.observe(el);
    wake();

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
      rest();
    };
  }, [safeMode, trigger, charCount]);

  return (
    <div
      ref={root}
      className={`sw-glitch sw-glitch--${safeMode} font-black ${className ?? ""}`.trim()}
      style={
        {
          fontSize: fontSize ?? "clamp(2rem, 8vw, 5rem)",
          "--sw-color-a": enableShadows ? shadowColors[0] : "currentColor",
          "--sw-color-b": enableShadows ? shadowColors[1] : "currentColor",
          ...style,
        } as CSSProperties
      }
    >
      <style>{CSS}</style>
      <span className="sw-glitch__text" aria-hidden={chars ? "true" : undefined}>
        {chars
          ? chars.map((char, i) => (
              <span
                key={i}
                ref={(node) => {
                  charRefs.current[i] = node;
                }}
                className="sw-glitch__char"
              >
                {char}
              </span>
            ))
          : text}
      </span>
      {chars ? <span className="sw-glitch__sr">{text}</span> : null}
      <span className="sw-glitch__slice sw-glitch__slice--b" aria-hidden="true">
        {text}
      </span>
      <span className="sw-glitch__slice sw-glitch__slice--a" aria-hidden="true">
        {text}
      </span>
    </div>
  );
}

export default GlitchText;
