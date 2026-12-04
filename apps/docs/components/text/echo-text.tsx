"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "./use-in-view";

type Direction = "right" | "left" | "up" | "down" | "diagonal";
type Ease = "linear" | "ease-out" | "ease-in-out" | "snappy";
type Mode = "entrance" | "pointer" | "both";
type Trail = "pointer" | "auto" | "scroll";

type EchoTextProps = {
  text?: string;
  echoes?: number;
  lag?: number;
  offset?: number;
  direction?: Direction;
  fade?: number;
  blur?: number;
  tint?: string;
  echoColors?: string[];
  echoStyle?: "solid" | "outline";
  echoScale?: number;
  mode?: Mode;
  trail?: Trail;
  clickBurst?: boolean;
  cursorRadius?: number;
  duration?: number;
  ease?: Ease;
  fontSize?: string | number;
  fontWeight?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
};

const VECTORS: Record<Direction, { x: number; y: number }> = {
  right: { x: 1, y: 0 },
  left: { x: -1, y: 0 },
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  diagonal: { x: 0.72, y: 0.72 },
};

const EASES: Record<Ease, (t: number) => number> = {
  linear: (t) => t,
  "ease-out": (t) => 1 - Math.pow(1 - t, 3),
  "ease-in-out": (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  snappy: (t) => 1 - Math.pow(1 - t, 5),
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function EchoText({
  text = "Motion Echo",
  echoes = 12,
  lag = 0.24,
  offset = 36,
  direction = "right",
  fade = 0.72,
  blur = 3,
  tint = "#7dd3fc",
  echoColors,
  echoStyle = "solid",
  echoScale = 1,
  mode = "both",
  trail = "pointer",
  clickBurst = true,
  cursorRadius = 320,
  duration = 900,
  ease = "ease-out",
  fontSize = "clamp(3rem, 9vw, 7rem)",
  fontWeight = 800,
  color = "currentColor",
  className,
  style,
}: EchoTextProps) {
  const reduced = useReducedMotion();
  const rootRef = useRef<HTMLSpanElement | null>(null);
  const burstRef = useRef<HTMLSpanElement | null>(null);
  const copyRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [ready, setReady] = useState(false);

  const count = reduced ? 0 : clamp(Math.round(echoes), 0, 24);
  const indexes = useMemo(
    () => Array.from({ length: count }, (_, index) => count - index),
    [count],
  );
  const ramp = Array.isArray(echoColors) && echoColors.length ? echoColors : null;

  const echoColor = (index: number) => {
    if (ramp) {
      const depth = count > 1 ? (index - 1) / (count - 1) : 0;
      return `color-mix(in srgb, ${ramp[ramp.length - 1]} ${Math.round(depth * 100)}%, ${ramp[0]})`;
    }
    return tint ? `color-mix(in srgb, ${tint} ${Math.min(72, 18 + index * 5)}%, currentColor)` : undefined;
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root || reduced) return;
    setReady(true);

    const vector = VECTORS[direction] ?? VECTORS.right;
    const safeOffset = clamp(Number(offset) || 0, 0, 120);
    const safeLag = clamp(Number(lag) || 0.16, 0.02, 0.5);
    const safeFade = clamp(Number(fade) || 0.64, 0.1, 0.95);
    const safeBlur = clamp(Number(blur) || 0, 0, 16);
    const safeScale = clamp(Number(echoScale) || 1, 0.25, 2.5);
    const safeDuration = Math.max(0, Number(duration) || 0);
    const easeFn = EASES[ease] ?? EASES["ease-out"];
    const entranceEnabled = mode === "entrance" || mode === "both";
    const liveEnabled = mode === "pointer" || mode === "both";
    const canHover = Boolean(window.matchMedia?.("(hover: hover) and (pointer: fine)").matches);
    const drifting = liveEnabled && trail === "auto";
    const scrolling = liveEnabled && trail === "scroll";
    const following = liveEnabled && canHover && !scrolling;

    const state = {
      pointerX: 0,
      pointerY: 0,
      targetX: 0,
      targetY: 0,
      lastX: 0,
      lastY: 0,
      activity: entranceEnabled ? 1 : 0,
      positions: Array.from({ length: count + 1 }, (_, index) => {
        const amount = entranceEnabled ? safeOffset * (index + 0.35) : 0;
        return { x: vector.x * amount, y: vector.y * amount };
      }),
      start: performance.now(),
      last: 0,
      drift: 0,
      phase: 0,
      pointerNear: false,
      pointerTime: -Infinity,
      visible: true,
      scrollX: 0,
      scrollY: 0,
      lastScrollX: 0,
      lastScrollY: 0,
      velocityX: 0,
      velocityY: 0,
    };

    for (let index = 1; index <= count; index += 1) {
      const copy = copyRefs.current[index];
      if (copy) copy.style.filter = safeBlur > 0 ? `blur(${((safeBlur * index) / Math.max(1, count)).toFixed(2)}px)` : "none";
    }

    let frame = 0;

    const tick = (now: number) => {
      frame = 0;
      const dt = state.last ? clamp(now - state.last, 0, 64) : 16.67;
      const step = dt / 16.67;
      state.last = now;

      const elapsed = now - state.start;
      const progress = entranceEnabled && safeDuration > 0 ? clamp(elapsed / safeDuration, 0, 1) : 1;
      const rest = entranceEnabled ? 1 - easeFn(progress) : 0;
      const targetSpeed = Math.hypot(state.targetX - state.lastX, state.targetY - state.lastY);
      state.lastX = state.targetX;
      state.lastY = state.targetY;

      if (drifting) {
        const away = !following || !state.pointerNear || now - state.pointerTime > 2600;
        state.drift += ((away ? 1 : 0) - state.drift) * (1 - Math.pow(0.965, step));
        state.phase += (dt / 7200) * Math.PI * 2;
      }

      if (scrolling) {
        const blend = 1 - Math.pow(0.7, step);
        state.velocityX += (state.scrollX / Math.max(step, 0.25) - state.velocityX) * blend;
        state.velocityY += (state.scrollY / Math.max(step, 0.25) - state.velocityY) * blend;
        state.scrollX = 0;
        state.scrollY = 0;
      }

      const speed = Math.hypot(state.velocityX, state.velocityY);
      const limit = safeOffset * 4;
      const shiftX = clamp(-state.velocityX * 3.2, -limit, limit);
      const shiftY = clamp(-state.velocityY * 3.2, -limit, limit);
      const followX = state.targetX * (1 - state.drift);
      const followY = state.targetY * (1 - state.drift);
      let maxSeparation = 0;
      let maxGap = 0;

      for (let index = 0; index <= count; index += 1) {
        const copy = copyRefs.current[index];
        const current = state.positions[index];
        if (!copy || !current) continue;
        const depth = count ? index / count : 0;
        const amount = rest * safeOffset * (index + 0.35);
        let desiredX = followX + vector.x * amount;
        let desiredY = followY + vector.y * amount;

        if (state.drift > 0.0005) {
          const phase = state.phase - index * (0.12 + safeLag * 1.1);
          const swing = safeOffset * state.drift * (0.25 + 0.75 * depth);
          desiredX += Math.sin(phase) * swing;
          desiredY += Math.sin(phase) * Math.cos(phase) * swing * 1.3;
        }

        const lerp = 1 - Math.pow(1 - clamp(0.34 / (1 + index * safeLag * 4.2), 0.018, 0.36), step);
        current.x += (desiredX - current.x) * lerp;
        current.y += (desiredY - current.y) * lerp;
        maxGap = Math.max(maxGap, Math.abs(desiredX - current.x), Math.abs(desiredY - current.y));

        const x = current.x + shiftX * depth;
        const y = current.y + shiftY * depth;
        const scale = 1 + (safeScale - 1) * depth;
        copy.style.transform = `translate3d(${x.toFixed(3)}px, ${y.toFixed(3)}px, 0) scale(${scale.toFixed(4)})`;

        if (index > 0) {
          const front = state.positions[0];
          maxSeparation = Math.max(maxSeparation, Math.hypot(x - front.x, y - front.y));
        }
      }

      const separation = safeOffset > 0 ? clamp(maxSeparation / (safeOffset * 2.25), 0, 1) : 0;
      const targetActivity = safeOffset > 0 ? clamp(targetSpeed / (safeOffset * 0.35), 0, 1) : 0;
      const nextActivity = Math.max(rest, separation, targetActivity, state.drift * 0.9, clamp(speed / 5, 0, 1));
      state.activity += (nextActivity - state.activity) * (1 - Math.pow(0.82, step));

      for (let index = 1; index <= count; index += 1) {
        const copy = copyRefs.current[index];
        if (copy) copy.style.opacity = String(Math.pow(safeFade, index) * state.activity);
      }

      const running =
        progress < 1 || state.activity > 0.002 || maxGap > 0.05 || speed > 0.02 || (drifting && state.visible);
      if (!running) state.activity = 0;
      if (running) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame) {
        state.last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = clamp((event.clientX - (rect.left + rect.width / 2)) / (rect.width * 0.5), -1, 1);
      const ny = clamp((event.clientY - (rect.top + rect.height / 2)) / (rect.height * 0.5), -1, 1);
      state.targetX = nx * safeOffset * 0.9;
      state.targetY = ny * safeOffset * 0.9;
      state.pointerNear = true;
      state.pointerTime = performance.now();
      wake();
    };

    const onPointerOut = (event: PointerEvent) => {
      if (event.relatedTarget) return;
      state.pointerNear = false;
      state.targetX = 0;
      state.targetY = 0;
      wake();
    };

    const onScroll = () => {
      state.scrollX += window.scrollX - state.lastScrollX;
      state.scrollY += window.scrollY - state.lastScrollY;
      state.lastScrollX = window.scrollX;
      state.lastScrollY = window.scrollY;
      wake();
    };

    const onBurst = (event: PointerEvent) => {
      const layer = burstRef.current;
      const rect = root.getBoundingClientRect();
      if (!layer || !count || !rect.width || !rect.height) return;
      const originX = clamp((event.clientX - rect.left) / rect.width, 0, 1) * 100;
      const originY = clamp((event.clientY - rect.top) / rect.height, 0, 1) * 100;
      const amount = clamp(Math.round(count / 3) + 2, 3, 6);
      const front = state.positions[0];
      for (let index = 0; index < amount; index += 1) {
        const node = document.createElement("span");
        node.textContent = text;
        node.style.position = "absolute";
        node.style.left = "0";
        node.style.top = "0";
        node.style.whiteSpace = "nowrap";
        node.style.pointerEvents = "none";
        node.style.transformOrigin = `${originX.toFixed(1)}% ${originY.toFixed(1)}%`;
        node.style.color = echoColor(1 + Math.round((index / Math.max(1, amount - 1)) * (count - 1))) ?? "";
        node.style.opacity = "0";
        layer.appendChild(node);
        const spread = 1 + 0.34 * clamp(safeOffset / 36, 0.35, 2.5);
        node.animate(
          [
            { transform: `translate3d(${front.x}px, ${front.y}px, 0) scale(1)`, opacity: 0 },
            {
              transform: `translate3d(${front.x}px, ${front.y}px, 0) scale(${spread})`,
              opacity: 0.55 * Math.pow(safeFade, index * 0.5),
              offset: 0.45,
            },
            {
              transform: `translate3d(${front.x}px, ${front.y}px, 0) scale(${spread * 1.1})`,
              opacity: 0,
            },
          ],
          { duration: 1100, delay: index * 80, easing: "cubic-bezier(0.22,1,0.36,1)" },
        ).onfinish = () => node.remove();
      }
    };

    if (following) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerout", onPointerOut);
    }
    if (scrolling) window.addEventListener("scroll", onScroll, { passive: true });
    if (clickBurst && count) root.addEventListener("pointerdown", onBurst);

    let observer: IntersectionObserver | undefined;
    if (drifting && typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver((entries) => {
        state.visible = entries[entries.length - 1].isIntersecting;
        if (state.visible) wake();
      });
      observer.observe(root);
    }

    tick(state.start);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerout", onPointerOut);
      window.removeEventListener("scroll", onScroll);
      root.removeEventListener("pointerdown", onBurst);
      observer?.disconnect();
    };
  }, [
    blur,
    clickBurst,
    count,
    direction,
    duration,
    ease,
    echoColors,
    echoScale,
    fade,
    lag,
    mode,
    offset,
    reduced,
    text,
    tint,
    trail,
  ]);

  return (
    <span
      ref={rootRef}
      className={`relative inline-block whitespace-nowrap ${className ?? ""}`.trim()}
      style={{
        fontSize,
        fontWeight,
        color,
        cursor: clickBurst && count ? "pointer" : undefined,
        ...style,
      }}
    >
      <span ref={burstRef} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      {indexes.map((index) => (
        <span
          key={`echo-${index}`}
          aria-hidden="true"
          ref={(node) => {
            copyRefs.current[index] = node;
          }}
          className="pointer-events-none absolute top-0 left-0 whitespace-nowrap"
          style={{
            color: echoColor(index),
            opacity: 0,
            WebkitTextStroke: echoStyle === "outline" ? "1px currentColor" : undefined,
            WebkitTextFillColor: echoStyle === "outline" ? "transparent" : undefined,
          }}
        >
          {text}
        </span>
      ))}
      <span
        ref={(node) => {
          copyRefs.current[0] = node;
        }}
        className="relative inline-block whitespace-nowrap"
        style={{ opacity: ready || reduced ? 1 : 1 }}
      >
        {text}
      </span>
    </span>
  );
}
