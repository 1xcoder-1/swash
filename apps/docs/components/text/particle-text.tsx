"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "./use-in-view";

type ParticleTextProps = {
  text?: string;
  particleSize?: number;
  density?: number;
  color?: string;
  highlightColor?: string;
  highlightMode?: "motion" | "tone";
  shape?: "circle" | "square" | "line";
  intro?: "gather" | "scatter" | "scan" | "none";
  scatter?: number;
  gatherDuration?: number;
  stagger?: number;
  clickBurst?: boolean;
  burstStrength?: number;
  pointerRepel?: number;
  repelRadius?: number;
  idleDrift?: number;
  trigger?: "mount" | "view";
  fontSize?: string | number;
  fontWeight?: number;
  fontFamily?: string;
  glow?: boolean;
  className?: string;
  style?: CSSProperties;
};

type Particle = {
  x: number;
  y: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  seed: number;
  depth: number;
  delay: number;
  tone: number;
  angle: number;
  length: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const parseColor = (value: string) => {
  const probe = document.createElement("canvas").getContext("2d");
  if (!probe) return { r: 0, g: 0, b: 0 };
  probe.fillStyle = value;
  const resolved = probe.fillStyle;
  if (resolved.startsWith("#")) {
    const hex = resolved.slice(1);
    const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    };
  }
  const match = resolved.match(/\d+/g);
  return match
    ? { r: Number(match[0]), g: Number(match[1]), b: Number(match[2]) }
    : { r: 0, g: 0, b: 0 };
};

export function ParticleText({
  text = "Particle Text",
  particleSize = 2,
  density = 4,
  color = "currentColor",
  highlightColor = "#ff5a36",
  highlightMode = "motion",
  shape = "circle",
  intro = "gather",
  scatter = 180,
  gatherDuration = 1600,
  stagger = 420,
  clickBurst = true,
  burstStrength = 1,
  pointerRepel = 40,
  repelRadius = 120,
  idleDrift = 0.7,
  trigger = "mount",
  fontSize = "clamp(3rem, 12vw, 8rem)",
  fontWeight = 800,
  fontFamily = "inherit",
  glow = true,
  className,
  style,
}: ParticleTextProps) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const started = trigger === "mount" ? true : inView;

  useEffect(() => {
    const root = ref.current;
    const canvas = canvasRef.current;
    if (!root || !canvas || !started) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const probe = document.createElement("span");
    probe.textContent = text;
    Object.assign(probe.style, {
      position: "absolute",
      visibility: "hidden",
      pointerEvents: "none",
      whiteSpace: "pre",
      inset: "0 auto auto 0",
      color,
      fontFamily,
      fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
      fontWeight: String(fontWeight),
    });
    root.appendChild(probe);
    const computed = getComputedStyle(probe);
    const ink = computed.color || "#000";
    const family = computed.fontFamily || "sans-serif";
    const sizeValue = computed.fontSize;
    probe.remove();

    const base = parseColor(ink);
    const accent = parseColor(highlightColor);
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let disposed = false;
    let start = performance.now();
    let last = 0;
    const pointer = { x: 0, y: 0, active: false };
    const bursts: { x: number; y: number; age: number }[] = [];

    const build = () => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const off = document.createElement("canvas");
      off.width = canvas.width;
      off.height = canvas.height;
      const offCtx = off.getContext("2d", { willReadFrequently: true });
      if (!offCtx) return;
      offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      offCtx.fillStyle = "#fff";
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";

      let size = parseFloat(sizeValue) || 96;
      offCtx.font = `${fontWeight} ${size}px ${family}`;
      const lines = String(text).split("\n");
      const widest = Math.max(...lines.map((line) => offCtx.measureText(line).width), 1);
      const fit = Math.min(1, (width * 0.92) / widest);
      size *= fit;
      offCtx.font = `${fontWeight} ${size}px ${family}`;
      const lineStep = size * 1.05;
      const top = height / 2 - ((lines.length - 1) * lineStep) / 2;
      lines.forEach((line, index) => offCtx.fillText(line, width / 2, top + index * lineStep));

      const data = offCtx.getImageData(0, 0, off.width, off.height).data;
      const points: { x: number; y: number; alpha: number }[] = [];
      const gap = Math.max(2, density);
      for (let y = 0; y < off.height; y += gap * dpr) {
        for (let x = 0; x < off.width; x += gap * dpr) {
          const alpha = data[(Math.floor(y) * off.width + Math.floor(x)) * 4 + 3];
          if (alpha > 128) points.push({ x: x / dpr, y: y / dpr, alpha });
        }
      }
      const max = 4200;
      const stride = Math.max(1, Math.ceil(points.length / max));
      const chosen = points.filter((_, index) => index % stride === 0);
      const centerX = width / 2;
      const centerY = height / 2;

      particles = chosen.map((point, index) => {
        const seed = ((index * 9301 + 49297) % 233280) / 233280;
        const depth = 0.45 + (((index * 233 + 97) % 1000) / 1000) * 0.9;
        let startX = point.x;
        let startY = point.y;
        let delay = 0;
        if (intro === "gather") {
          const angle = seed * Math.PI * 2;
          const radius = Math.max(width, height) * (0.6 + seed * 0.5);
          startX = centerX + Math.cos(angle) * radius;
          startY = centerY + (Math.sin(angle) * radius) / (width / Math.max(1, height));
          delay = seed * stagger;
        } else if (intro === "scatter") {
          const angle = seed * Math.PI * 2;
          const spread = scatter * (0.35 + depth * 0.75);
          startX = point.x + Math.cos(angle) * spread;
          startY = point.y + Math.sin(angle) * spread;
          delay = seed * stagger;
        } else if (intro === "scan") {
          startX = -40 - seed * 120;
          startY = point.y;
          delay = (point.x / Math.max(1, width)) * stagger;
        }
        return {
          x: startX,
          y: startY,
          startX,
          startY,
          targetX: point.x,
          targetY: point.y,
          vx: 0,
          vy: 0,
          seed,
          depth,
          delay: reduced ? 0 : delay,
          tone: clamp(point.x / Math.max(1, width) + (seed - 0.5) * 0.35, 0, 1),
          angle: -Math.PI / 4,
          length: 0,
        };
      });
      start = performance.now();
    };

    const draw = (now: number) => {
      frame = 0;
      if (disposed) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const elapsed = now - start;
      if (reduced) {
        particles.forEach((particle) => {
          particle.x = particle.targetX;
          particle.y = particle.targetY;
        });
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (glow) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgb(${accent.r}, ${accent.g}, ${accent.b})`;
      }

      for (const particle of particles) {
        const local = clamp((elapsed - particle.delay) / Math.max(1, gatherDuration), 0, 1);
        const eased = 1 - Math.pow(1 - local, 3);
        const targetX = particle.startX + (particle.targetX - particle.startX) * eased;
        const targetY = particle.startY + (particle.targetY - particle.startY) * eased;

        const drift = idleDrift * Math.sin(now / 1400 + particle.seed * 12) * (1 - eased * 0.4);
        let ax = (targetX + drift - particle.x) * 0.09;
        let ay = (targetY + drift * 0.6 - particle.y) * 0.09;

        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < repelRadius && distance > 0.01) {
            const push = (1 - distance / repelRadius) * pointerRepel * 0.06;
            ax += (dx / distance) * push;
            ay += (dy / distance) * push;
          }
        }

        for (const burst of bursts) {
          const dx = particle.x - burst.x;
          const dy = particle.y - burst.y;
          const distance = Math.hypot(dx, dy) || 1;
          const life = 1 - burst.age / 0.9;
          if (life > 0 && distance < 220) {
            const push = (1 - distance / 220) * life * burstStrength * 2.4;
            ax += (dx / distance) * push;
            ay += (dy / distance) * push;
          }
        }

        particle.vx = (particle.vx + ax) * 0.86;
        particle.vy = (particle.vy + ay) * 0.86;
        particle.x += particle.vx;
        particle.y += particle.vy;

        const speed = Math.hypot(particle.vx, particle.vy);
        const heat =
          highlightMode === "motion"
            ? clamp(speed / 6, 0, 1)
            : particle.tone;
        const r = Math.round(base.r + (accent.r - base.r) * heat);
        const g = Math.round(base.g + (accent.g - base.g) * heat);
        const b = Math.round(base.b + (accent.b - base.b) * heat);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${0.35 + 0.65 * eased})`;
        const size = particleSize * (0.7 + particle.depth * 0.5);

        if (shape === "square") {
          ctx.fillRect(particle.x - size / 2, particle.y - size / 2, size, size);
        } else if (shape === "line") {
          const aim = Math.atan2(particle.vy, particle.vx);
          particle.angle += (aim - particle.angle) * 0.2;
          particle.length = size + Math.min(size * 4, speed * 1.6);
          ctx.save();
          ctx.translate(particle.x, particle.y);
          ctx.rotate(particle.angle);
          ctx.fillRect(-particle.length / 2, -size / 2, particle.length, size);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, size / 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.shadowBlur = 0;
      bursts.forEach((burst) => {
        burst.age += dt;
      });
      for (let i = bursts.length - 1; i >= 0; i -= 1) {
        if (bursts[i].age > 0.9) bursts.splice(i, 1);
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onDown = (event: PointerEvent) => {
      if (!clickBurst) return;
      const rect = canvas.getBoundingClientRect();
      bursts.push({ x: event.clientX - rect.left, y: event.clientY - rect.top, age: 0 });
      if (bursts.length > 3) bursts.shift();
    };

    const observer = new ResizeObserver(build);
    observer.observe(root);
    build();
    frame = requestAnimationFrame(draw);

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, [
    burstStrength,
    clickBurst,
    color,
    density,
    fontFamily,
    fontSize,
    fontWeight,
    gatherDuration,
    glow,
    highlightColor,
    highlightMode,
    idleDrift,
    intro,
    particleSize,
    pointerRepel,
    reduced,
    repelRadius,
    scatter,
    shape,
    stagger,
    started,
    text,
    ref,
  ]);

  return (
    <div
      ref={ref}
      className={`relative inline-block ${className ?? ""}`.trim()}
      style={{ ...style, minWidth: "1px", minHeight: "1px" }}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      <span className="sr-only">{text}</span>
    </div>
  );
}
