"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export type PixelRevealTextProps = {
  text?: string;
  /** Type size in px. */
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string | number;
  /** Base colour of the letters; inherits the theme colour when left out. */
  color?: string;
  /** Accent colour of the moving wavefront. */
  edgeColor?: string;
  /** Size of one pixel block, in px. */
  pixelSize?: number;
  /** How random the matrix is, 0 to 1. */
  noiseStrength?: number;
  /** Fixed reveal from 0 to 1; scroll drives it when left out. */
  progress?: number;
  className?: string;
  style?: CSSProperties;
};

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** The nearest box that scrolls, or null for the page. */
function scrollBoxOf(node: HTMLElement | null): HTMLElement | null {
  let parent = node?.parentElement ?? null;
  while (parent && parent !== document.body) {
    if (/(auto|scroll)/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
}

/** Stable random number for a cell, so the noise never flickers. */
function noise(x: number, y: number) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

/**
 * The words are rasterised once, then shown as a grid of pixel blocks. Each
 * block has its own random threshold, so the letters come out of matrix noise
 * as you scroll, with a lit edge on the blocks that are just arriving.
 */
export function PixelRevealText({
  text = "Every detail, perfected.",
  fontSize = 44,
  fontFamily = "inherit",
  fontWeight = 600,
  color,
  edgeColor = "#ffe9a8",
  pixelSize = 4,
  noiseStrength = 0.35,
  progress,
  className,
  style,
}: PixelRevealTextProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const driven = typeof progress === "number";
  const value = driven ? clamp01(progress) : scrolled;

  useEffect(() => {
    if (driven) return;
    const el = wrap.current;
    if (!el) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const box = scrollBoxOf(el);
      const viewTop = box ? box.getBoundingClientRect().top : 0;
      const vh = box ? box.clientHeight : window.innerHeight;
      const start = viewTop + vh * 0.9;
      const end = viewTop + vh * 0.35;
      setScrolled(clamp01((start - rect.top) / Math.max(1, start - end)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    document.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", onScroll);
    return () => {
      document.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [driven]);

  useEffect(() => {
    const box = wrap.current;
    const cv = canvas.current;
    if (!box || !cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const computed = getComputedStyle(box);
    const family = fontFamily === "inherit" ? computed.fontFamily : fontFamily;
    const ink = color ?? computed.color;
    const font = `${fontWeight} ${fontSize}px ${family}`;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    ctx.font = font;
    const width = Math.ceil(ctx.measureText(text).width) + fontSize * 0.5;
    const height = Math.ceil(fontSize * 1.4);
    cv.width = Math.round(width * dpr);
    cv.height = Math.round(height * dpr);
    cv.style.width = `${width}px`;
    cv.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const mask = document.createElement("canvas");
    mask.width = width;
    mask.height = height;
    const maskCtx = mask.getContext("2d");
    if (!maskCtx) return;
    maskCtx.font = font;
    maskCtx.fillStyle = "#fff";
    maskCtx.textBaseline = "middle";
    maskCtx.fillText(text, fontSize * 0.25, height / 2);
    const pixels = maskCtx.getImageData(0, 0, width, height).data;

    ctx.clearRect(0, 0, width, height);
    const cell = Math.max(1, Math.round(pixelSize));
    const revealed = value;
    const randomness = Math.min(1, Math.max(0, noiseStrength));

    for (let y = 0; y < height; y += cell) {
      for (let x = 0; x < width; x += cell) {
        const alpha = pixels[(Math.floor(y + cell / 2) * width + Math.floor(x + cell / 2)) * 4 + 3];
        if (alpha < 40) continue;
        const row = y / height;
        const column = x / width;
        const need =
          (1 - randomness) * row + randomness * (noise(x / cell, y / cell) * 0.7 + column * 0.3);
        if (revealed >= need) {
          const near = Math.abs(revealed - need) < 0.06;
          ctx.fillStyle = near ? edgeColor : ink;
          ctx.globalAlpha = near ? 1 : Math.min(1, 0.35 + revealed * 0.9);
          ctx.fillRect(x, y, cell - 0.5, cell - 0.5);
        } else if (revealed > 0.02) {
          ctx.fillStyle = ink;
          ctx.globalAlpha = 0.05;
          ctx.fillRect(x, y, cell - 1, cell - 1);
        }
      }
    }
    ctx.globalAlpha = 1;
  }, [value, text, fontSize, fontFamily, fontWeight, color, edgeColor, pixelSize, noiseStrength]);

  return (
    <div ref={wrap} className={`relative inline-block ${className ?? ""}`.trim()} style={style}>
      <span className="sr-only">{text}</span>
      <canvas ref={canvas} aria-hidden="true" className="block" />
    </div>
  );
}

export default PixelRevealText;
