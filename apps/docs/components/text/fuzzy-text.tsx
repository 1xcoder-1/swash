"use client";

import { useEffect, useRef, type CSSProperties } from "react";

type Direction = "horizontal" | "vertical" | "both";

export type FuzzyTextProps = {
  text?: string;
  fontSize?: string | number;
  fontWeight?: number;
  enableHover?: boolean;
  baseIntensity?: number;
  hoverIntensity?: number;
  fuzzRange?: number;
  sliceSize?: number;
  fps?: number;
  direction?: Direction;
  color?: string;
  className?: string;
  style?: CSSProperties;
};

/**
 * The words are drawn on a canvas, then cut into thin slices. Each slice slips
 * sideways on every frame, so the type looks like a shaky old signal. Point at
 * it and the shake grows.
 */
export function FuzzyText({
  text = "Fuzzy text",
  fontSize = "clamp(2rem, 8vw, 5rem)",
  fontWeight = 900,
  enableHover = true,
  baseIntensity = 0.18,
  hoverIntensity = 0.5,
  fuzzRange = 30,
  sliceSize = 1,
  fps = 60,
  direction = "horizontal",
  color = "currentColor",
  className,
  style,
}: FuzzyTextProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tuning = useRef({ enableHover, hoverIntensity, fps, baseIntensity, sliceSize, direction });
  tuning.current = { enableHover, hoverIntensity, fps, baseIntensity, sliceSize, direction };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const source = document.createElement("canvas");
    const sourceCtx = source.getContext("2d");
    if (!sourceCtx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let intensity = reduce ? 0 : baseIntensity;
    let hovering = false;
    let frame = 0;
    let lastDraw = 0;
    let ink = color;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const probe = document.createElement("span");
      probe.style.cssText = `position:absolute;visibility:hidden;font-size:${typeof fontSize === "number" ? `${fontSize}px` : fontSize};font-weight:${fontWeight}`;
      (canvas.parentElement ?? document.body).appendChild(probe);
      const px = parseFloat(getComputedStyle(probe).fontSize) || 48;
      probe.remove();
      const family = getComputedStyle(canvas).fontFamily || "sans-serif";
      const padX = fuzzRange + 20;
      const font = `${fontWeight} ${px}px ${family}`;
      sourceCtx.font = font;
      const textWidth = sourceCtx.measureText(text).width;
      width = Math.ceil(textWidth + padX * 2);
      height = Math.ceil(px * 1.4);
      canvas.width = Math.ceil(width * dpr);
      canvas.height = Math.ceil(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      source.width = canvas.width;
      source.height = canvas.height;
      sourceCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sourceCtx.font = font;
      sourceCtx.textBaseline = "middle";
      ink = color === "currentColor" ? getComputedStyle(canvas).color || "#000" : color;
      sourceCtx.fillStyle = ink;
      sourceCtx.fillText(text, padX, height / 2);
    };

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const limit = 1000 / Math.max(1, tuning.current.fps);
      if (now - lastDraw < limit / 2) return;
      lastDraw = now;
      const target = reduce ? 0 : hovering && tuning.current.enableHover ? tuning.current.hoverIntensity : tuning.current.baseIntensity;
      intensity += (target - intensity) * 0.08;
      const amp = intensity * fuzzRange * dpr;
      const step = Math.max(1, Math.round(Math.max(1, tuning.current.sliceSize) * dpr));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (amp < 0.5) {
        ctx.drawImage(source, 0, 0);
        return;
      }
      if (tuning.current.direction === "vertical") {
        for (let x = 0; x < source.width; x += step) {
          const w = Math.min(step, source.width - x);
          const shift = Math.round((Math.random() - 0.5) * amp);
          ctx.drawImage(source, x, 0, w, source.height, x, shift, w, source.height);
        }
        return;
      }
      for (let y = 0; y < source.height; y += step) {
        const h = Math.min(step, source.height - y);
        const dx = Math.round((Math.random() - 0.5) * amp);
        const dy = tuning.current.direction === "both" ? Math.round((Math.random() - 0.5) * amp * 0.5) : 0;
        ctx.drawImage(source, 0, y, source.width, h, dx, y + dy, source.width, h);
      }
    };

    build();
    frame = requestAnimationFrame(draw);

    const onEnter = () => {
      hovering = true;
    };
    const onLeave = () => {
      hovering = false;
    };
    canvas.addEventListener("pointerenter", onEnter);
    canvas.addEventListener("pointerleave", onLeave);
    const resize = new ResizeObserver(build);
    if (canvas.parentElement) resize.observe(canvas.parentElement);

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
      resize.disconnect();
    };
  }, [text, fontSize, fontWeight, fuzzRange, color]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={text}
      className={`max-w-full ${className ?? ""}`.trim()}
      style={style}
    />
  );
}

export default FuzzyText;
