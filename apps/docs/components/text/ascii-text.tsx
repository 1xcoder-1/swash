"use client";

import { useEffect, useRef, type CSSProperties } from "react";

export type ASCIITextProps = {
  text?: string;
  asciiFontSize?: number;
  charset?: string;
  colors?: string[];
  textScale?: number;
  waves?: number;
  waveSpeed?: number;
  scramble?: number;
  tilt?: number;
  interactive?: boolean;
  clickRipple?: boolean;
  className?: string;
  style?: CSSProperties;
};

const CHARSET = " .:-=+*#%@";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * The word is sampled into a grid of monospace characters. Each cell takes a
 * glyph from the ramp by brightness, then waves, tilts and scrambles as the
 * pointer moves over it.
 */
export function ASCIIText({
  text = "ASCII",
  asciiFontSize = 8,
  charset = CHARSET,
  colors = ["#ff5d8f", "#ffa861", "#ffe066"],
  textScale = 1,
  waves = 1,
  waveSpeed = 1,
  scramble = 0.6,
  tilt = 1,
  interactive = true,
  clickRipple = true,
  className,
  style,
}: ASCIITextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settings = useRef({ text, asciiFontSize, charset, colors, textScale, waves, waveSpeed, scramble, tilt, interactive, clickRipple });
  settings.current = { text, asciiFontSize, charset, colors, textScale, waves, waveSpeed, scramble, tilt, interactive, clickRipple };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const off = document.createElement("canvas");
    const offCtx = off.getContext("2d", { willReadFrequently: true });
    if (!offCtx) return;

    let cols = 0;
    let rows = 0;
    let cell = 8;
    let grid: number[] = [];
    let dpr = 1;
    let frame = 0;
    let clock = 0;
    let last = 0;
    const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, seen: false };
    const ripples: { x: number; y: number; start: number }[] = [];

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const width = Math.max(120, Math.round(rect.width || canvas.clientWidth || 320));
      const height = Math.max(80, Math.round(rect.height || canvas.clientHeight || 160));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const s = settings.current;
      cell = Math.max(4, s.asciiFontSize);
      const fontPx = Math.round(Math.min(width / 6, height / 2.2) * clamp(s.textScale, 0.1, 3));
      off.width = Math.max(2, width);
      off.height = Math.max(2, height);
      offCtx.setTransform(1, 0, 0, 1, 0, 0);
      offCtx.clearRect(0, 0, off.width, off.height);
      offCtx.font = `600 ${fontPx}px ui-sans-serif, system-ui, sans-serif`;
      offCtx.textAlign = "center";
      offCtx.textBaseline = "middle";
      offCtx.fillStyle = "#fff";
      offCtx.fillText(s.text, off.width / 2, off.height / 2);
      const data = offCtx.getImageData(0, 0, off.width, off.height).data;

      cols = Math.floor(off.width / cell);
      rows = Math.floor(off.height / cell);
      grid = new Array(cols * rows).fill(0);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          let sum = 0;
          for (let sy = 0; sy < cell; sy += 2) {
            for (let sx = 0; sx < cell; sx += 2) {
              const px = Math.min(off.width - 1, x * cell + sx);
              const py = Math.min(off.height - 1, y * cell + sy);
              sum += data[(py * off.width + px) * 4 + 3];
            }
          }
          const samples = Math.ceil(cell / 2) ** 2;
          grid[y * cols + x] = sum / samples / 255;
        }
      }
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      clock += dt;
      const s = settings.current;
      const ramp = Array.from(s.charset.length > 1 ? s.charset : CHARSET);
      const follow = 1 - Math.exp(-dt / 0.12);
      pointer.sx += (pointer.x - pointer.sx) * follow;
      pointer.sy += (pointer.y - pointer.sy) * follow;

      while (ripples.length && now - ripples[0].start > 900) ripples.shift();
      const tiltX = (pointer.sx - 0.5) * 26 * s.tilt;
      const tiltY = (pointer.sy - 0.5) * 14 * s.tilt;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, tiltX * dpr, tiltY * dpr);
      ctx.font = `500 ${Math.round(cell * 0.96)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const value = grid[y * cols + x];
          if (value < 0.06) continue;
          const u = x / Math.max(1, cols - 1);
          const wave = reduce ? 0 : Math.sin(u * Math.PI * 2 * s.waves + clock * s.waveSpeed * 2) * cell * 0.45;
          const scramblePick = !reduce && Math.random() < s.scramble * 0.02 ? Math.floor(Math.random() * ramp.length) : -1;
          const index = scramblePick >= 0 ? scramblePick : clamp(Math.round(value * (ramp.length - 1)), 0, ramp.length - 1);
          const glyph = ramp[index];
          if (!glyph || glyph === " ") continue;

          const distance = Math.hypot((pointer.sx - u) * 1.2, pointer.sy - 0.5);
          let boost = s.interactive ? clamp(1 - distance, 0, 1) * 0.25 : 0;
          for (const ripple of ripples) {
            const age = (now - ripple.start) / 900;
            const d = Math.hypot(u - ripple.x, 0.5 - ripple.y);
            if (Math.abs(d - age * 0.9) < 0.12) boost = Math.max(boost, 0.6 * (1 - age));
          }
          const tone = clamp(u * 0.7 + value * 0.5 + boost, 0, 0.999);
          const palette = s.colors.length ? s.colors : ["#ffffff"];
          const color = palette[clamp(Math.floor(tone * palette.length), 0, palette.length - 1)];
          ctx.globalAlpha = 0.25 + 0.75 * Math.min(1, value + boost);
          ctx.fillStyle = color;
          ctx.fillText(glyph, x * cell + cell / 2, y * cell + cell / 2 + wave);
        }
      }
      ctx.globalAlpha = 1;
    };

    build();
    frame = requestAnimationFrame(draw);

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      pointer.y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      pointer.seen = true;
    };
    const onDown = (event: PointerEvent) => {
      if (!settings.current.clickRipple) return;
      const rect = canvas.getBoundingClientRect();
      ripples.push({
        x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
        y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
        start: performance.now(),
      });
      if (ripples.length > 4) ripples.shift();
    };
    const onLeave = () => {
      pointer.x = 0.5;
      pointer.y = 0.5;
      pointer.seen = false;
    };

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerleave", onLeave);
    const resize = new ResizeObserver(build);
    resize.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerleave", onLeave);
      resize.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={text}
      className={`max-w-full cursor-crosshair ${className ?? ""}`.trim()}
      style={{ height: 160, ...style }}
    />
  );
}

export default ASCIIText;
