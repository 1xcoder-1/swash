"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { useReducedMotion } from "./use-in-view";

type TechTextProps = {
  text?: string;
  fontFamily?: string;
  fontWeight?: number;
  fontSize?: number;
  letterSpacing?: number;
  color?: string;
  accentColor?: string;
  align?: "left" | "center" | "right";
  reach?: number;
  softness?: number;
  dashLength?: number;
  dashGap?: number;
  strokeWidth?: number;
  lineStyle?: "solid" | "dashed" | "dotted";
  reveal?: "letter" | "word" | "line";
  specks?: number;
  selection?: boolean;
  labels?: boolean;
  draggable?: boolean;
  bounce?: number;
  sweep?: boolean;
  speed?: number;
  clickKick?: boolean;
  intro?: "none" | "fade" | "draw" | "stagger";
  introDuration?: number;
  guides?: boolean;
  className?: string;
  style?: CSSProperties;
};

type Glyph = {
  char: string;
  x: number;
  baseline: number;
  box: { x1: number; y1: number; x2: number; y2: number };
  fill: HTMLCanvasElement;
  dashes: HTMLCanvasElement;
  accent: HTMLCanvasElement;
  offset: { x: number; y: number };
  velocity: { x: number; y: number };
  outline: number;
  shown: number;
  index: number;
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export function TechText({
  text = "Tech Text",
  fontFamily = "",
  fontWeight = 600,
  fontSize = 150,
  letterSpacing = -0.05,
  color = "currentColor",
  accentColor = "currentColor",
  align = "center",
  reach = 200,
  softness = 0.7,
  dashLength = 4,
  dashGap = 2,
  strokeWidth = 1.5,
  lineStyle = "dashed",
  reveal = "letter",
  specks = 15,
  selection = true,
  labels = true,
  draggable = true,
  bounce = 0.4,
  sweep = true,
  speed = 1,
  clickKick = true,
  intro = "none",
  introDuration = 2,
  guides = false,
  className,
  style,
}: TechTextProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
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
      fontFamily: fontFamily || "inherit",
      fontSize: `${fontSize}px`,
      fontWeight: String(fontWeight),
    });
    root.appendChild(probe);
    const computed = getComputedStyle(probe);
    const ink = computed.color || "#000";
    const family = computed.fontFamily || "sans-serif";
    probe.remove();

    const accentProbe = document.createElement("canvas").getContext("2d");
    let accent = ink;
    if (accentProbe && accentColor && !/^(currentcolor|inherit)$/i.test(accentColor.trim())) {
      accentProbe.fillStyle = accentColor;
      accent = accentProbe.fillStyle;
    }

    let glyphs: Glyph[] = [];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let disposed = false;
    let start = performance.now();
    let last = 0;
    let hovered = -1;
    let dragging = -1;
    let dragStart = { x: 0, y: 0 };
    let dragOrigin = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0, active: false };
    const kicks: { x: number; y: number; age: number }[] = [];
    const specksList: { x: number; y: number; size: number; seed: number }[] = [];

    const fontFor = (size: number) => `${fontWeight} ${size}px ${family}`;

    const sprite = (
      glyph: { char: string; x: number; baseline: number; box: Glyph["box"] },
      dashed: boolean,
      size: number,
      inkColor: string,
    ) => {
      const pad = Math.ceil(strokeWidth * 2 + 4);
      const left = glyph.box.x1 - pad;
      const top = glyph.box.y1 - pad;
      const w = glyph.box.x2 - glyph.box.x1 + pad * 2;
      const h = glyph.box.y2 - glyph.box.y1 + pad * 2;
      const image = document.createElement("canvas");
      image.width = Math.max(1, Math.ceil(w * dpr));
      image.height = Math.max(1, Math.ceil(h * dpr));
      const c = image.getContext("2d");
      if (!c) return image;
      c.setTransform(dpr, 0, 0, dpr, -left * dpr, -top * dpr);
      c.font = fontFor(size);
      c.textAlign = "left";
      c.textBaseline = "alphabetic";
      if (dashed) {
        c.lineJoin = "round";
        c.lineWidth = strokeWidth * 2;
        c.strokeStyle = inkColor;
        if (lineStyle !== "solid") c.setLineDash([Math.max(1, dashLength), Math.max(1, dashGap)]);
        c.strokeText(glyph.char, glyph.x, glyph.baseline);
        c.setLineDash([]);
        c.globalCompositeOperation = "destination-out";
        c.fillStyle = "#000";
        c.fillText(glyph.char, glyph.x, glyph.baseline);
        c.globalCompositeOperation = "source-over";
      } else {
        c.fillStyle = inkColor;
        c.fillText(glyph.char, glyph.x, glyph.baseline);
      }
      return image;
    };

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

      const measure = document.createElement("canvas").getContext("2d");
      if (!measure) return;
      measure.font = fontFor(fontSize);
      const metrics = measure.measureText(text);
      const textWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
      const fit = Math.min(1, (width * 0.9) / Math.max(textWidth, 1), (height * 0.66) / fontSize);
      const size = Math.max(10, fontSize * fit);
      measure.font = fontFor(size);
      const full = measure.measureText(text);
      const spacing = letterSpacing * size;
      const totalWidth =
        Array.from(text).reduce((sum, char) => sum + measure.measureText(char).width + spacing, 0) - spacing;
      let cursor =
        align === "center" ? (width - totalWidth) / 2 : align === "right" ? width - totalWidth - 8 : 8;
      const baseline = height / 2 + (full.actualBoundingBoxAscent - full.actualBoundingBoxDescent) / 2;

      glyphs = Array.from(text).map((char, index) => {
        const own = measure.measureText(char);
        const x = cursor;
        cursor += own.width + spacing;
        const box = {
          x1: x - own.actualBoundingBoxLeft,
          y1: baseline - own.actualBoundingBoxAscent,
          x2: x + own.actualBoundingBoxRight,
          y2: baseline + own.actualBoundingBoxDescent,
        };
        const base = { char, x, baseline, box };
        return {
          ...base,
          fill: sprite(base, false, size, ink),
          dashes: sprite(base, true, size, ink),
          accent: sprite(base, false, size, accent),
          offset: { x: 0, y: 0 },
          velocity: { x: 0, y: 0 },
          outline: 0,
          shown: 0,
          index,
        };
      });

      specksList.length = 0;
      for (let i = 0; i < specks; i += 1) {
        specksList.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: 0.6 + Math.random() * 1.4,
          seed: Math.random() * 100,
        });
      }
      start = performance.now();
    };

    const draw = (now: number) => {
      frame = 0;
      if (disposed) return;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
      last = now;
      const elapsed = (now - start) / 1000;
      const introOn = intro !== "none" && !reduced;
      const progress = introOn ? clamp(elapsed / Math.max(0.1, introDuration), 0, 1) : 1;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      if (guides) {
        ctx.save();
        ctx.strokeStyle = "rgba(127,127,127,0.35)";
        ctx.fillStyle = "rgba(127,127,127,0.75)";
        ctx.font = "10px ui-monospace, monospace";
        ctx.setLineDash([3, 4]);
        const lines = [
          { y: height * 0.28, label: "cap height" },
          { y: height * 0.42, label: "x-height" },
          { y: height * 0.72, label: "baseline" },
          { y: height * 0.82, label: "descender" },
        ];
        lines.forEach((line) => {
          ctx.beginPath();
          ctx.moveTo(0, line.y);
          ctx.lineTo(width, line.y);
          ctx.stroke();
          ctx.fillText(line.label, 6, line.y - 4);
        });
        ctx.restore();
      }

      if (specks > 0) {
        ctx.save();
        ctx.fillStyle = "rgba(127,127,127,0.5)";
        specksList.forEach((speck) => {
          const x = (speck.x + Math.sin(elapsed * 0.3 + speck.seed) * 8 + width) % width;
          const y = (speck.y + Math.cos(elapsed * 0.24 + speck.seed) * 6 + height) % height;
          ctx.beginPath();
          ctx.arc(x, y, speck.size, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      }

      const sweepX = sweep ? ((elapsed * speed * 220) % (width + 400)) - 200 : -1000;

      glyphs.forEach((glyph) => {
        const centerX = (glyph.box.x1 + glyph.box.x2) / 2 + glyph.offset.x;
        const centerY = (glyph.box.y1 + glyph.box.y2) / 2 + glyph.offset.y;
        const distance = Math.hypot(centerX - pointer.x, centerY - pointer.y);
        const near = pointer.active ? 1 - smoothstep(reach * softness, reach, distance) : 0;
        const target = reduced ? 0 : near;
        glyph.outline += (target - glyph.outline) * 0.18;

        if (dragging !== glyph.index) {
          glyph.velocity.x += -glyph.offset.x * 0.14;
          glyph.velocity.y += -glyph.offset.y * 0.14;
          glyph.velocity.x *= 0.82 - bounce * 0.1;
          glyph.velocity.y *= 0.82 - bounce * 0.1;
          glyph.offset.x += glyph.velocity.x;
          glyph.offset.y += glyph.velocity.y;
        }

        for (const kick of kicks) {
          const dx = centerX - kick.x;
          const dy = centerY - kick.y;
          const d = Math.hypot(dx, dy) || 1;
          if (d < 180) {
            const power = (1 - d / 180) * (1 - kick.age / 0.8) * 26;
            glyph.velocity.x += (dx / d) * power;
            glyph.velocity.y += (dy / d) * power;
          }
        }

        let shown = 1;
        if (introOn) {
          if (intro === "fade") shown = progress;
          else if (intro === "draw") shown = progress;
          else if (intro === "stagger") {
            const delay = reveal === "word" ? 0 : (glyph.index / Math.max(1, glyphs.length)) * 0.7;
            shown = clamp((progress - delay) / 0.3, 0, 1);
          }
        }
        glyph.shown = shown;

        const drawX = glyph.box.x1 - Math.ceil(strokeWidth * 2 + 4) + glyph.offset.x;
        const drawY = glyph.box.y1 - Math.ceil(strokeWidth * 2 + 4) + glyph.offset.y;

        ctx.globalAlpha = shown * (1 - glyph.outline);
        ctx.drawImage(glyph.fill, drawX, drawY);

        if (glyph.outline > 0.01) {
          ctx.globalAlpha = shown * glyph.outline;
          ctx.drawImage(glyph.dashes, drawX, drawY);
        }

        if (sweep && Math.abs(centerX - sweepX) < 60) {
          ctx.globalAlpha = shown * (1 - Math.abs(centerX - sweepX) / 60) * 0.8;
          ctx.drawImage(glyph.accent, drawX, drawY);
        }

        if (selection && glyph.index === hovered) {
          ctx.globalAlpha = 0.9;
          ctx.strokeStyle = accent;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 3]);
          ctx.strokeRect(
            glyph.box.x1 + glyph.offset.x - 3,
            glyph.box.y1 + glyph.offset.y - 3,
            glyph.box.x2 - glyph.box.x1 + 6,
            glyph.box.y2 - glyph.box.y1 + 6,
          );
          ctx.setLineDash([]);
        }

        if (labels && (glyph.index === hovered || glyph.index === dragging)) {
          ctx.globalAlpha = 1;
          ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
          ctx.fillStyle = accent;
          const label = `${glyph.char}  x:${Math.round(glyph.offset.x)}  y:${Math.round(glyph.offset.y)}`;
          ctx.fillText(label, glyph.box.x1 + glyph.offset.x, glyph.box.y1 + glyph.offset.y - 8);
        }

        ctx.globalAlpha = 1;
      });

      kicks.forEach((kick) => {
        kick.age += dt;
      });
      for (let i = kicks.length - 1; i >= 0; i -= 1) {
        if (kicks[i].age > 0.8) kicks.splice(i, 1);
      }

      if (!reduced) frame = requestAnimationFrame(draw);
    };

    const hit = (x: number, y: number) => {
      for (let i = glyphs.length - 1; i >= 0; i -= 1) {
        const glyph = glyphs[i];
        if (
          x > glyph.box.x1 + glyph.offset.x - 4 &&
          x < glyph.box.x2 + glyph.offset.x + 4 &&
          y > glyph.box.y1 + glyph.offset.y - 4 &&
          y < glyph.box.y2 + glyph.offset.y + 4
        ) {
          return i;
        }
      }
      return -1;
    };

    const onMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
      hovered = hit(pointer.x, pointer.y);
      if (dragging >= 0) {
        const glyph = glyphs[dragging];
        if (glyph) {
          glyph.offset.x = dragOrigin.x + (pointer.x - dragStart.x);
          glyph.offset.y = dragOrigin.y + (pointer.y - dragStart.y);
        }
      }
    };
    const onLeave = () => {
      pointer.active = false;
      hovered = -1;
    };
    const onDown = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const index = hit(x, y);
      if (index >= 0 && draggable) {
        dragging = index;
        dragStart = { x, y };
        dragOrigin = { ...glyphs[index].offset };
        canvas.setPointerCapture(event.pointerId);
      }
      if (clickKick) {
        kicks.push({ x, y, age: 0 });
        if (kicks.length > 4) kicks.shift();
      }
    };
    const onUp = () => {
      dragging = -1;
    };

    const observer = new ResizeObserver(build);
    observer.observe(root);
    build();
    frame = requestAnimationFrame(draw);

    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [
    accentColor,
    align,
    bounce,
    clickKick,
    color,
    dashGap,
    dashLength,
    draggable,
    fontFamily,
    fontSize,
    fontWeight,
    guides,
    intro,
    introDuration,
    labels,
    letterSpacing,
    lineStyle,
    reach,
    reduced,
    reveal,
    selection,
    softness,
    specks,
    speed,
    strokeWidth,
    sweep,
    text,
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
    </div>
  );
}
