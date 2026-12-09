"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ICON_PATHS, ICON_STROKE, runsOf, spokenText, type IconName } from "./icons";

type SwarmProps = {
  shapes?: string[];
  grid?: number;
  reach?: number;
  hold?: number;
  sweep?: number;
  weight?: number;
  dither?: boolean;
  color?: string;
  accent?: string;
  className?: string;
  style?: CSSProperties;
};

type Dot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  delay: number;
  shade: number;
  active: boolean;
  alpha: number;
};

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function Swarm({
  shapes = ["Hello", "Swarm"],
  grid = 4,
  reach = 70,
  hold = 3200,
  sweep = 700,
  weight = 800,
  dither = true,
  color = "currentColor",
  accent = "var(--brand)",
  className,
  style,
}: SwarmProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shapesKey = shapes.join("\u0000");
  const shapesRef = useRef(shapes);
  shapesRef.current = shapes;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    if (!shapesRef.current.length) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resolve = (value: string) => {
      if (!value || value === "currentColor") return getComputedStyle(host).color;
      const probe = document.createElement("span");
      probe.style.color = value;
      probe.style.display = "none";
      host.appendChild(probe);
      const resolved = getComputedStyle(probe).color;
      probe.remove();
      return resolved || value;
    };
    const ink = resolve(color);
    const glow = resolve(accent);

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let shapeIndex = 0;
    let shapeStart = performance.now();
    let raf = 0;
    let lastFrame = performance.now();
    let pointer = { x: -9999, y: -9999 };
    let visible = true;
    let settled = 0;

    const off = document.createElement("canvas");
    const octx = off.getContext("2d", { willReadFrequently: true });

    // Icons are drawn with the same paths as the DOM set, on a 24 x 24 grid,
    // so a canvas word and a text word look like the same family.
    const drawIcon = (name: IconName, cx: number, cy: number, size: number) => {
      if (!octx) return;
      const scale = size / 24;
      octx.save();
      octx.translate(cx - size / 2, cy - size / 2);
      octx.scale(scale, scale);
      octx.lineWidth = ICON_STROKE * 1.35;
      for (const d of ICON_PATHS[name]) octx.stroke(new Path2D(d));
      octx.restore();
    };

    const sample = (word: string) => {
      if (!octx) return [] as { x: number; y: number }[];
      off.width = Math.max(1, Math.round(width));
      off.height = Math.max(1, Math.round(height));
      octx.clearRect(0, 0, width, height);
      const cs = getComputedStyle(host);
      const family = cs.fontFamily || "sans-serif";
      const runs = runsOf(word);
      const gap = 0.12;
      const iconWidth = 0.94;

      const widthAt = (size: number) => {
        octx.font = `${weight} ${size}px ${family}`;
        let total = 0;
        for (const run of runs) {
          total += run.kind === "text" ? octx.measureText(run.value).width : size * (iconWidth + gap * 2);
        }
        return total;
      };

      let size = height * 0.62;
      const maxW = width * 0.88;
      let measured = widthAt(size);
      if (measured > maxW && measured > 0) {
        size = Math.max(8, size * (maxW / measured));
        measured = widthAt(size);
      }

      octx.font = `${weight} ${size}px ${family}`;
      octx.textAlign = "left";
      octx.textBaseline = "middle";
      octx.fillStyle = "#fff";
      octx.strokeStyle = "#fff";
      octx.lineCap = "round";
      octx.lineJoin = "round";

      let x = width / 2 - measured / 2;
      const cy = height / 2;
      for (const run of runs) {
        if (run.kind === "text") {
          octx.fillText(run.value, x, cy);
          x += octx.measureText(run.value).width;
        } else {
          x += size * gap;
          drawIcon(run.name, x + (size * iconWidth) / 2, cy, size * iconWidth);
          x += size * (iconWidth + gap);
        }
      }

      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(2, Math.round(grid * dpr));
      const points: { x: number; y: number }[] = [];
      for (let y = 0; y < off.height; y += step) {
        for (let px = 0; px < off.width; px += step) {
          const alpha = data[(y * off.width + px) * 4 + 3];
          if (alpha > 140) points.push({ x: px / dpr, y: y / dpr });
        }
      }
      return points;
    };

    const build = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      shapeIndex = 0;
      shapeStart = performance.now();
      lastFrame = shapeStart;
      assign(0, true);
    };

    const assign = (index: number, instant = false) => {
      const list = shapesRef.current;
      const word = list[index % Math.max(1, list.length)] ?? "";
      const points = sample(word);
      const now = performance.now();
      const cx = width / 2;
      const cy = height / 2;
      const maxD = Math.hypot(width / 2, height / 2) || 1;

      if (dots.length < points.length) {
        for (let i = dots.length; i < points.length; i += 1) {
          const p = points[i];
          dots.push({
            x: instant ? p.x : cx + (Math.random() - 0.5) * width,
            y: instant ? p.y : cy + (Math.random() - 0.5) * height,
            vx: 0,
            vy: 0,
            tx: p.x,
            ty: p.y,
            delay: 0,
            shade: 1,
            active: true,
            alpha: instant ? 1 : 0,
          });
        }
      }

      dots.forEach((dot, i) => {
        const p = points[i];
        if (!p) {
          // Extra dots fade out where they are, so a shorter word never pops.
          dot.active = false;
          return;
        }
        dot.active = true;
        dot.tx = p.x;
        dot.ty = p.y;
        // The word forms from the middle out, both ways, in one calm sweep.
        dot.delay = instant ? 0 : (Math.hypot(p.x - cx, p.y - cy) / maxD) * sweep;
        const bx = Math.floor(p.x / Math.max(2, grid)) % 4;
        const by = Math.floor(p.y / Math.max(2, grid)) % 4;
        const lit = 1 - (p.x / Math.max(1, width)) * 0.55 - (p.y / Math.max(1, height)) * 0.25;
        dot.shade = dither ? Math.max(0.25, Math.min(1, lit + (BAYER[by][bx] / 16 - 0.5) * 0.35)) : 1;
      });
      shapeStart = now;
      settled = 0;
    };

    const draw = (now: number) => {
      const dt = Math.min(2, Math.max(0.25, (now - lastFrame) / (1000 / 60)));
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);

      let close = 0;
      let shown = 0;

      for (const dot of dots) {
        const target = dot.active ? 1 : 0;
        dot.alpha += (target - dot.alpha) * Math.min(1, 0.18 * dt);
        if (dot.alpha < 0.01) continue;

        if (dot.active) {
          const ready = now - shapeStart >= dot.delay;
          if (ready) {
            const dx = dot.tx - dot.x;
            const dy = dot.ty - dot.y;
            dot.vx += dx * 0.085 * dt;
            dot.vy += dy * 0.085 * dt;
            if (Math.hypot(dx, dy) < 1.6) close += 1;
          }
          shown += 1;
        }

        const px = dot.x - pointer.x;
        const py = dot.y - pointer.y;
        const dist = Math.hypot(px, py);
        if (dist < reach && dist > 0.001) {
          const force = (1 - dist / reach) * 3.4 * dt;
          dot.vx += (px / dist) * force;
          dot.vy += (py / dist) * force;
        }

        const damp = Math.pow(0.82, dt);
        dot.vx *= damp;
        dot.vy *= damp;
        dot.x += dot.vx * dt;
        dot.y += dot.vy * dt;

        const speed = Math.hypot(dot.vx, dot.vy);
        const travelling = speed > 1.1;
        ctx.globalAlpha = dot.alpha * (travelling ? Math.min(1, 0.35 + speed * 0.12) : dot.shade);
        ctx.fillStyle = travelling ? glow : ink;
        const size = Math.max(1.5, grid * 0.85);
        ctx.fillRect(dot.x - size / 2, dot.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;

      settled = shown ? close / shown : 1;

      // Move on only when the word has landed, with a hard limit as a backstop.
      const age = now - shapeStart;
      if (age > hold && (settled > 0.9 || age > hold + sweep * 2.4)) {
        shapeIndex += 1;
        assign(shapeIndex);
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      draw(now);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const onLeave = () => {
      pointer = { x: -9999, y: -9999 };
    };

    const ro = new ResizeObserver(() => build());
    ro.observe(host);
    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(host);

    host.addEventListener("pointermove", onPointer);
    host.addEventListener("pointerleave", onLeave);

    build();
    draw(performance.now());
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          build();
          draw(performance.now());
        })
        .catch(() => {});
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, [shapesKey, grid, reach, hold, sweep, weight, dither, color, accent]);

  return (
    <div ref={hostRef} className={`relative block w-full ${className ?? ""}`.trim()} style={style}>
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <span className="sr-only">{shapes.map(spokenText).join(", ")}</span>
    </div>
  );
}
