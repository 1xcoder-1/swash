"use client";

import { createElement, useEffect, useRef, useState, type CSSProperties, type ElementType } from "react";
import { useInView } from "./use-in-view";
import { splitGraphemes } from "./graphemes";

type GravityTypeProps = {
  text?: string;
  as?: ElementType;
  gravity?: number;
  bounce?: number;
  spin?: number;
  loop?: boolean;
  trigger?: "view" | "mount";
  className?: string;
  style?: CSSProperties;
};

type Body = {
  el: HTMLSpanElement;
  y: number;
  vy: number;
  rot: number;
  vrot: number;
  delay: number;
  resting: boolean;
};

const STEP = 1 / 120;
const SETTLE_HOLD = 1.5;
const LAND_SPEED = 160;

export function GravityType({
  text = "GRAVITY",
  as = "p",
  gravity = 2200,
  bounce = 0.45,
  spin = 1,
  loop = true,
  trigger = "view",
  className,
  style,
}: GravityTypeProps) {
  const { ref, inView } = useInView<HTMLElement>(false);
  const started = trigger === "mount" ? true : inView;
  const bodies = useRef<Body[]>([]);
  const raf = useRef(0);
  const [placed, setPlaced] = useState(false);

  useEffect(() => {
    const host = ref.current;
    if (!started || !host) return;

    const els = Array.from(host.querySelectorAll<HTMLSpanElement>("[data-i]"));
    if (!els.length) return;
    bodies.current = [];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      els.forEach((el) => {
        el.style.transform = "";
        el.style.visibility = "visible";
      });
      setPlaced(true);
      return;
    }

    const line = host.offsetHeight || 80;
    let disposed = false;
    let elapsed = 0;
    let restFor = 0;
    let acc = 0;
    let last = performance.now();

    const spawn = () => {
      bodies.current = els.map((el, i) => {
        const y = -line * (1.3 + Math.random() * 1.1);
        const rot = (Math.random() * 2 - 1) * 42 * spin;
        const vrot = (Math.random() * 2 - 1) * 220 * spin;
        const delay = i * 0.045 + Math.random() * 0.05;
        el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg)`;
        el.style.visibility = "visible";
        return { el, y, vy: 0, rot, vrot, delay, resting: false };
      });
      elapsed = 0;
      restFor = 0;
      acc = 0;
    };

    const step = (dt: number) => {
      for (const body of bodies.current) {
        if (body.resting || elapsed < body.delay) continue;

        body.vy += gravity * dt;
        body.y += body.vy * dt;
        body.rot += body.vrot * dt;

        if (body.y < 0) continue;
        body.y = 0;

        if (body.vy > LAND_SPEED) {
          body.vy = -body.vy * bounce;
          body.vrot *= 0.55;
          body.rot *= 0.9;
          continue;
        }

        body.vy = 0;
        body.vrot *= 0.86;
        body.rot *= 0.88;
        if (Math.abs(body.rot) < 0.25) {
          body.rot = 0;
          body.vrot = 0;
          body.resting = true;
        }
      }
    };

    const draw = () => {
      for (const body of bodies.current) {
        if (elapsed < body.delay) continue;
        body.el.style.transform = `translate3d(0, ${body.y.toFixed(2)}px, 0) rotate(${body.rot.toFixed(2)}deg)`;
      }
    };

    const tick = (now: number) => {
      if (disposed) return;
      raf.current = requestAnimationFrame(tick);

      const frame = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += frame;
      acc += frame;
      while (acc >= STEP) {
        step(STEP);
        acc -= STEP;
      }
      draw();

      const active = bodies.current.some((body) => !body.resting);
      restFor = active ? 0 : restFor + frame;
      if (loop && restFor > SETTLE_HOLD) spawn();
    };

    spawn();
    setPlaced(true);
    last = performance.now();
    raf.current = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf.current);
    };
  }, [started, text, gravity, bounce, spin, loop, ref]);

  return createElement(
    as,
    { ref, className: `relative block ${className ?? ""}`.trim(), style },
    <span key="label" className="sr-only">
      {text}
    </span>,
    <span key="letters" aria-hidden="true" className="inline-flex flex-nowrap justify-center whitespace-nowrap">
      {splitGraphemes(text).map((ch, i) => (
        <span
          key={i}
          data-i={i}
          className="inline-block will-change-transform"
          style={{ transformOrigin: "50% 100%", visibility: placed ? "visible" : "hidden" }}
        >
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>,
  );
}
