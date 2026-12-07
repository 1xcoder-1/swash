"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Effect = "scramble" | "lift" | "blur" | "magnify";

export type ScrambledTextProps = {
  text?: string;
  radius?: number;
  duration?: number;
  speed?: number;
  scrambleChars?: string;
  scrambleColor?: string;
  effect?: Effect;
  strength?: number;
  trail?: number;
  clickBurst?: boolean;
  intro?: boolean;
  className?: string;
  style?: CSSProperties;
};

const PHYSICAL: Record<string, boolean> = { lift: true, blur: true, magnify: true };

const falloff = (distance: number, radius: number) => {
  if (distance >= radius) return 0;
  const f = 1 - (distance / radius) ** 2;
  return f * f;
};

type Cell = {
  node: HTMLSpanElement;
  char: string;
  x: number;
  y: number;
  energy: number;
  dx: number;
  dy: number;
  until: number;
  shown: boolean;
};

/**
 * Characters near the pointer break into noise and settle back. Move the
 * pointer across the line and the letters dissolve under it in a soft trail.
 */
export function ScrambledText({
  text = "Move the pointer across this line and watch the letters dissolve.",
  radius = 100,
  duration = 1.2,
  speed = 0.5,
  scrambleChars = ".:",
  scrambleColor = "",
  effect = "scramble",
  strength = 1,
  trail = 0.6,
  clickBurst = true,
  intro = true,
  className,
  style,
}: ScrambledTextProps) {
  const root = useRef<HTMLParagraphElement>(null);
  const options = useRef({ radius, duration, speed, scrambleChars, scrambleColor, effect, strength, trail, clickBurst });
  options.current = { radius, duration, speed, scrambleChars, scrambleColor, effect, strength, trail, clickBurst };
  const chars = Array.from(text);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cells: Cell[] = [];
    let raf = 0;
    let last = 0;
    let measured = false;
    let fontPx = 16;
    const pointer = { x: 0, y: 0, sx: 0, sy: 0, inside: false };
    const waves: { x: number; y: number; age: number; life: number; reach: number }[] = [];

    const glyphs = Array.from(el.querySelectorAll<HTMLSpanElement>("[data-char]")).map((node) => {
      const cell: Cell = { node, char: node.dataset.char ?? "", x: 0, y: 0, energy: 0, dx: 0, dy: 0, until: 0, shown: false };
      cells.push(cell);
      return cell;
    });

    const measure = () => {
      fontPx = parseFloat(window.getComputedStyle(el).fontSize) || 16;
      const rootRect = el.getBoundingClientRect();
      glyphs.forEach((cell) => {
        const rect = cell.node.getBoundingClientRect();
        cell.x = rect.left - rootRect.left + rect.width / 2;
        cell.y = rect.top - rootRect.top + rect.height / 2;
      });
      measured = true;
    };

    const local = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      return [event.clientX - rect.left, event.clientY - rect.top] as const;
    };

    const clear = (cell: Cell) => {
      cell.node.textContent = cell.char;
      cell.node.style.transform = "";
      cell.node.style.filter = "";
      cell.node.style.opacity = "";
      cell.node.style.color = "";
      cell.shown = false;
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!measured) measure();
      const opt = options.current;
      const mode = PHYSICAL[opt.effect] && !reduce ? opt.effect : "";
      const amount = Math.max(0, opt.strength);
      const reach = Math.max(1, opt.radius);
      const width = Math.max(fontPx * 1.3, 16);
      const follow = 1 - Math.exp(-dt / 0.06);
      const attack = 1 - Math.exp(-dt / 0.08);
      const release = 1 - Math.exp(-dt / Math.max(0.04, opt.trail / 3));
      pointer.sx += (pointer.x - pointer.sx) * follow;
      pointer.sy += (pointer.y - pointer.sy) * follow;

      let busy = waves.length > 0 || Math.abs(pointer.x - pointer.sx) + Math.abs(pointer.y - pointer.sy) > 0.2;

      cells.forEach((cell) => {
        // A scrambled glyph resolves a little at a time.
        if (cell.shown) {
          if (now >= cell.until) clear(cell);
          else if (Math.random() < 0.08 + 0.25 * opt.speed) {
            cell.node.textContent = opt.scrambleChars[Math.floor(Math.random() * opt.scrambleChars.length)] ?? ".";
            cell.node.style.color = opt.scrambleColor;
          }
          busy = true;
        }

        let target = 0;
        let tx = 0;
        let ty = 0;
        if (mode && pointer.inside) {
          const ax = cell.x - pointer.sx;
          const ay = cell.y - pointer.sy;
          target = falloff(Math.hypot(ax, ay), reach);
          tx = ax * 0.5 * amount * target;
          ty = ay * 0.5 * amount * target;
        }
        for (const wave of waves) {
          const ax = cell.x - wave.x;
          const ay = cell.y - wave.y;
          const d = Math.hypot(ax, ay);
          const at = 1 - (0.6 * d) / wave.reach;
          if (mode) {
            const swell = Math.min(1, Math.max(0, at)) * Math.exp(-(((d - wave.reach * wave.age / wave.life) / width) ** 2));
            if (swell > target) {
              target = swell;
              const push = (fontPx * 0.6 * amount * swell) / (d || 1);
              tx = ax * push;
              ty = ay * push;
            }
          }
        }
        const k = target > cell.energy ? attack : release;
        cell.energy += (target - cell.energy) * k;
        if (Math.abs(target - cell.energy) > 0.0005) busy = true;
        if (mode === "magnify") {
          cell.dx += (tx - cell.dx) * k;
          cell.dy += (ty - cell.dy) * k;
        }
        if (!mode) return;
        const e = cell.energy;
        if (e < 0.001) return;
        if (mode === "lift") {
          cell.node.style.transform = `translate3d(0, ${(-e * fontPx * 0.75 * amount).toFixed(2)}px, 0)`;
        } else if (mode === "blur") {
          cell.node.style.filter = `blur(${(e * fontPx * 0.24 * amount).toFixed(2)}px)`;
          cell.node.style.opacity = (1 - e * Math.min(0.7, 0.45 * amount)).toFixed(3);
          cell.node.style.transform = `scale(${(1 + e * 0.15 * amount).toFixed(4)})`;
        } else {
          cell.node.style.transform = `translate3d(${cell.dx.toFixed(2)}px, ${cell.dy.toFixed(2)}px, 0) scale(${(1 + e * 0.85 * amount).toFixed(4)})`;
          cell.node.style.zIndex = `${Math.round(e * 10)}`;
        }
      });

      for (let i = waves.length - 1; i >= 0; i--) {
        waves[i].age += dt;
        if (waves[i].age >= waves[i].life) waves.splice(i, 1);
      }
      if (busy) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const scrambleNear = () => {
      if (!measured) measure();
      const opt = options.current;
      cells.forEach((cell) => {
        const d = Math.hypot(pointer.x - cell.x, pointer.y - cell.y);
        if (d >= opt.radius) return;
        cell.shown = true;
        cell.until = performance.now() + opt.duration * 1000 * (1 - d / opt.radius) + 120;
        cell.node.textContent = opt.scrambleChars[Math.floor(Math.random() * opt.scrambleChars.length)] ?? ".";
        cell.node.style.color = opt.scrambleColor;
      });
      wake();
    };

    let moveFrame = 0;
    const onMove = (event: PointerEvent) => {
      const [x, y] = local(event);
      pointer.x = x;
      pointer.y = y;
      if (!pointer.inside) {
        pointer.sx = x;
        pointer.sy = y;
        pointer.inside = true;
      }
      if (PHYSICAL[options.current.effect]) {
        if (!reduce) wake();
      } else if (!moveFrame) {
        moveFrame = window.requestAnimationFrame(() => {
          moveFrame = 0;
          scrambleNear();
        });
      }
    };
    const onEnter = () => {
      measured = false;
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    const onDown = (event: PointerEvent) => {
      if (!options.current.clickBurst) return;
      if (!measured) measure();
      const [x, y] = local(event);
      let reach = 0;
      for (const cell of cells) reach = Math.max(reach, Math.hypot(cell.x - x, cell.y - y));
      reach += fontPx;
      if (waves.length > 3) waves.shift();
      waves.push({ x, y, age: 0, reach, life: 0.45 + reach / 1100 });
      cells.forEach((cell) => {
        if (Math.hypot(cell.x - x, cell.y - y) > reach) return;
        cell.shown = true;
        cell.until = performance.now() + options.current.duration * 1000 * 0.6;
      });
      wake();
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("pointerdown", onDown);
    const resize = new ResizeObserver(() => {
      measured = false;
    });
    resize.observe(el);

    // The line decodes once when it first comes into view.
    let introTimer = 0;
    if (intro && !reduce) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          if (!measured) measure();
          cells.forEach((cell, index) => {
            if (cell.char === " ") return;
            const delay = 150 + options.current.duration * 1000 * (0.75 * (index / cells.length) + 0.25 * Math.random());
            introTimer = window.setTimeout(() => {
              cell.shown = true;
              cell.until = performance.now() + 220;
              cell.node.textContent = options.current.scrambleChars[Math.floor(Math.random() * options.current.scrambleChars.length)] ?? ".";
              cell.node.style.color = options.current.scrambleColor;
              wake();
            }, delay);
          });
        },
        { rootMargin: "0px 0px -10% 0px" },
      );
      observer.observe(el);
      return () => {
        window.clearTimeout(introTimer);
        observer.disconnect();
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
        el.removeEventListener("pointerdown", onDown);
        resize.disconnect();
        cancelAnimationFrame(raf);
        cancelAnimationFrame(moveFrame);
      };
    }

    return () => {
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("pointerdown", onDown);
      resize.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(moveFrame);
    };
  }, [intro, text]);

  return (
    <p
      ref={root}
      aria-label={text}
      className={`max-w-2xl font-mono text-[clamp(15px,3.4vw,30px)] leading-snug ${className ?? ""}`.trim()}
      style={style}
    >
      {chars.map((char, i) => (
        <span key={`${char}-${i}`} data-char={char} aria-hidden="true" className="relative inline-block whitespace-pre">
          {char}
        </span>
      ))}
    </p>
  );
}

export default ScrambledText;
