"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "./use-in-view";

type WarpTextProps = {
  text?: string;
  color?: string;
  warpStrength?: number;
  warpScale?: number;
  speed?: number;
  pointerInfluence?: number;
  pointerStrength?: number;
  refraction?: number;
  chromatic?: number;
  ripple?: boolean;
  clickRipple?: boolean;
  idleDrift?: number;
  lens?: "bulge" | "pinch" | "swirl";
  intro?: boolean;
  fontSize?: string | number;
  fontWeight?: number;
  fontFamily?: string;
  letterSpacing?: string | number;
  lineHeight?: number;
  className?: string;
  style?: CSSProperties;
};

const hash = (x: number, y: number) => {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
};

const noise = (x: number, y: number) => {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return (a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy;
};

const fbm = (x: number, y: number) => {
  let value = 0;
  let amplitude = 0.5;
  for (let i = 0; i < 4; i += 1) {
    value += amplitude * noise(x, y);
    x *= 2.02;
    y *= 2.02;
    amplitude *= 0.5;
  }
  return value;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function WarpText({
  text = "Bend the moment",
  color = "currentColor",
  warpStrength = 0.08,
  warpScale = 1.7,
  speed = 0.55,
  pointerInfluence = 0.42,
  pointerStrength = 0.38,
  refraction = 0.018,
  chromatic = 0,
  ripple = true,
  clickRipple = true,
  idleDrift = 0.2,
  lens = "bulge",
  intro = true,
  fontSize = "clamp(3rem, 10vw, 9rem)",
  fontWeight = 800,
  fontFamily = "inherit",
  letterSpacing = "-0.06em",
  lineHeight = 0.9,
  className,
  style,
}: WarpTextProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setFailed(true);
      return;
    }

    const source = document.createElement("canvas");
    const sourceCtx = source.getContext("2d", { willReadFrequently: true });
    if (!sourceCtx) {
      setFailed(true);
      return;
    }
    const small = document.createElement("canvas");
    const smallCtx = small.getContext("2d");
    if (!smallCtx) {
      setFailed(true);
      return;
    }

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
      letterSpacing: typeof letterSpacing === "number" ? `${letterSpacing}px` : letterSpacing,
      lineHeight: String(lineHeight),
    });
    root.appendChild(probe);
    const computed = getComputedStyle(probe);
    const size = parseFloat(computed.fontSize) || 96;
    const ink = computed.color || "#000";
    const family = computed.fontFamily || "sans-serif";
    const spacing = computed.letterSpacing === "normal" ? 0 : parseFloat(computed.letterSpacing) || 0;
    probe.remove();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let sourceData: Uint8ClampedArray | null = null;
    let sourceWidth = 0;
    let sourceHeight = 0;
    let frame = 0;
    let disposed = false;
    let start = performance.now();
    let last = 0;
    let introProgress = intro && !reduced ? 0 : 1;
    const pointer = { x: 0, y: 0, active: 0, inside: false };
    const clicks: { x: number; y: number; age: number }[] = [];
    const step = 2;

    const drawText = () => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      source.width = canvas.width;
      source.height = canvas.height;
      sourceWidth = source.width;
      sourceHeight = source.height;
      sourceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sourceCtx.clearRect(0, 0, width, height);
      sourceCtx.fillStyle = ink;
      sourceCtx.textAlign = "center";
      sourceCtx.textBaseline = "middle";
      sourceCtx.font = `${fontWeight} ${size}px ${family}`;
      if ("letterSpacing" in sourceCtx) {
        (sourceCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
      }
      const lines = String(text).split("\n");
      const lineStep = size * lineHeight;
      const top = height / 2 - ((lines.length - 1) * lineStep) / 2;
      lines.forEach((line, index) => {
        sourceCtx.fillText(line, width / 2, top + index * lineStep);
      });
      sourceData = sourceCtx.getImageData(0, 0, sourceWidth, sourceHeight).data;
      small.width = Math.ceil(width / step);
      small.height = Math.ceil(height / step);
    };

    const sample = (x: number, y: number, channel: number) => {
      if (!sourceData) return 0;
      const sx = Math.round(x * dpr);
      const sy = Math.round(y * dpr);
      if (sx < 0 || sy < 0 || sx >= sourceWidth || sy >= sourceHeight) return 0;
      return sourceData[(sy * sourceWidth + sx) * 4 + channel];
    };

    const render = (now: number) => {
      frame = 0;
      if (disposed || !sourceData) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const time = reduced ? 0 : ((now - start) / 1000) * speed;

      if (introProgress < 1) introProgress = Math.min(1, introProgress + dt / 1.6);
      if (!reduced) {
        const target = pointer.inside ? 1 : idleDrift;
        pointer.active += (target - pointer.active) * (1 - Math.exp(-dt / 0.27));
      }

      const cols = small.width;
      const rows = small.height;
      const image = smallCtx.createImageData(cols, rows);
      const data = image.data;
      const driftX = time * 0.055;
      const driftY = -time * 0.045;
      const scale = Math.max(0.001, warpScale);
      const radius = Math.min(width, height) * 0.42;
      const amount = warpStrength * width * 0.5;
      const reveal = intro ? clamp(introProgress / 0.45, 0, 1) : 1;
      const settle = intro ? Math.pow(clamp((introProgress - 0.35) / 0.65, 0, 1), 3) : 1;

      for (let cy = 0; cy < rows; cy += 1) {
        for (let cx = 0; cx < cols; cx += 1) {
          const x = cx * step;
          const y = cy * step;
          const u = x / Math.max(1, width);
          const v = y / Math.max(1, height);
          const n1 = fbm(u * scale * 3.1 + driftX, v * scale * 3.1 + driftY);
          const n2 = fbm(u * scale * 2.3 - driftX * 0.7 + 5.2, v * scale * 2.3 + driftY * 0.7 + 1.3);
          let ox = (n1 - 0.5) * amount;
          let oy = (n2 - 0.5) * amount;

          if (ripple) {
            const wave = Math.sin((u * 6 + v * 4) * Math.PI + time * 1.6) * amount * 0.12;
            ox += wave;
            oy += wave * 0.6;
          }

          const dx = x - pointer.x;
          const dy = y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < radius && pointer.active > 0.001) {
            const fall = Math.pow(1 - distance / radius, 2) * pointerStrength * pointer.active * pointerInfluence * 2;
            if (lens === "pinch") {
              ox += (dx / distance) * fall * radius * 0.5;
              oy += (dy / distance) * fall * radius * 0.5;
            } else if (lens === "swirl") {
              const angle = fall * 1.4;
              const cos = Math.cos(angle);
              const sin = Math.sin(angle);
              ox += (dx * cos - dy * sin - dx) * 0.5;
              oy += (dx * sin + dy * cos - dy) * 0.5;
            } else {
              ox -= (dx / distance) * fall * radius * 0.5;
              oy -= (dy / distance) * fall * radius * 0.5;
            }
          }

          for (let i = clicks.length - 1; i >= 0; i -= 1) {
            const click = clicks[i];
            const ring = click.age * 320;
            const d = Math.hypot(x - click.x, y - click.y);
            const band = Math.abs(d - ring);
            if (band < 46) {
              const push = (1 - band / 46) * (1 - click.age / 1.6) * 26;
              ox += ((x - click.x) / (d || 1)) * push;
              oy += ((y - click.y) / (d || 1)) * push;
            }
          }

          const shift = chromatic * 0.02;
          const r = sample(x + ox * (1 + shift), y + oy * (1 + shift), 0);
          const g = sample(x + ox, y + oy, 1);
          const b = sample(x + ox * (1 - shift), y + oy * (1 - shift), 2);
          const a = sample(x + ox, y + oy, 3);
          const index = (cy * cols + cx) * 4;
          data[index] = r;
          data[index + 1] = g;
          data[index + 2] = b;
          data[index + 3] = a * reveal * (0.55 + 0.45 * settle);
        }
      }

      smallCtx.putImageData(image, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(small, 0, 0, canvas.width, canvas.height);

      clicks.forEach((click) => {
        click.age += dt;
      });
      for (let i = clicks.length - 1; i >= 0; i -= 1) {
        if (clicks[i].age > 1.6) clicks.splice(i, 1);
      }

      if (!reduced) frame = requestAnimationFrame(render);
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointer.x = ((event.clientX - rect.left) / rect.width) * width;
      pointer.y = ((event.clientY - rect.top) / rect.height) * height;
      pointer.inside = true;
    };
    const onLeave = () => {
      pointer.inside = false;
    };
    const onDown = (event: PointerEvent) => {
      if (!clickRipple) return;
      const rect = canvas.getBoundingClientRect();
      clicks.push({
        x: ((event.clientX - rect.left) / rect.width) * width,
        y: ((event.clientY - rect.top) / rect.height) * height,
        age: 0,
      });
      if (clicks.length > 4) clicks.shift();
    };

    const observer = new ResizeObserver(() => {
      drawText();
      if (reduced) render(performance.now());
    });
    observer.observe(root);
    drawText();
    pointer.x = width / 2;
    pointer.y = height / 2;
    start = performance.now();
    frame = requestAnimationFrame(render);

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
    chromatic,
    clickRipple,
    color,
    fontFamily,
    fontSize,
    fontWeight,
    idleDrift,
    intro,
    lens,
    letterSpacing,
    lineHeight,
    pointerInfluence,
    pointerStrength,
    reduced,
    ripple,
    speed,
    text,
    warpScale,
    warpStrength,
  ]);

  return (
    <div
      ref={rootRef}
      className={`relative inline-block ${className ?? ""}`.trim()}
      style={{ ...style, minWidth: "1px", minHeight: "1px" }}
      role="img"
      aria-label={text}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block h-full w-full" />
      {failed ? (
        <span
          aria-hidden="true"
          className="block whitespace-pre-wrap"
          style={{
            color,
            fontFamily,
            fontWeight,
            fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
            letterSpacing: typeof letterSpacing === "number" ? `${letterSpacing}px` : letterSpacing,
            lineHeight,
          }}
        >
          {text}
        </span>
      ) : null}
    </div>
  );
}
