"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { useInView, useReducedMotion } from "./use-in-view";
import { splitGraphemes } from "./graphemes";

type Hinge = "top" | "bottom" | "left" | "right";
type FoldStyle = "paper" | "blinds" | "flip";
type SplitBy = "char" | "word" | "line";
type Trigger = "mount" | "scroll" | "hover" | "loop";

type FoldTextProps = {
  text?: string;
  splitBy?: SplitBy;
  hinge?: Hinge;
  foldStyle?: FoldStyle;
  duration?: number;
  stagger?: number;
  staggerFrom?: "start" | "center" | "end";
  foldAngle?: number;
  ease?: "power3.out" | "power2.out" | "power1.out" | "expo.out";
  perspective?: number;
  creaseShading?: number;
  trigger?: Trigger;
  loopDelay?: number;
  hoverRefold?: boolean;
  refoldRadius?: number;
  refoldAngle?: number;
  fontSize?: number | string;
  fontWeight?: number;
  color?: string;
  className?: string;
  style?: CSSProperties;
};

const HINGES: Record<Hinge, { origin: string; axis: "rotateX" | "rotateY"; sign: number }> = {
  top: { origin: "50% 0%", axis: "rotateX", sign: -1 },
  bottom: { origin: "50% 100%", axis: "rotateX", sign: 1 },
  left: { origin: "0% 50%", axis: "rotateY", sign: 1 },
  right: { origin: "100% 50%", axis: "rotateY", sign: -1 },
};

const EASES = {
  "power3.out": (t: number) => 1 - Math.pow(1 - t, 3),
  "power2.out": (t: number) => 1 - Math.pow(1 - t, 2),
  "power1.out": (t: number) => t,
  "expo.out": (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
};

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export function FoldText({
  text = "Design unfolds",
  splitBy = "char",
  hinge = "top",
  foldStyle = "paper",
  duration = 0.65,
  stagger = 0.045,
  staggerFrom = "start",
  foldAngle = 92,
  ease = "power3.out",
  perspective = 700,
  creaseShading = 0.55,
  trigger = "mount",
  loopDelay = 1.4,
  hoverRefold = false,
  refoldRadius = 140,
  refoldAngle = 45,
  fontSize = 80,
  fontWeight = 800,
  color = "currentColor",
  className,
  style,
}: FoldTextProps) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLSpanElement>(false);
  const pieceRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const slatRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const creaseRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const config = HINGES[hinge] ?? HINGES.top;
  const safeAngle = clamp(foldAngle, 0, 180);
  const safeCrease = clamp(creaseShading, 0, 1);
  const safeStagger = Math.max(0, stagger);
  const safeDelay = Math.max(0, loopDelay);
  const safeRadius = Math.max(1, refoldRadius);
  const safeRefold = clamp(refoldAngle, 0, 180);
  const startsFolded = trigger !== "hover";
  const [hovered, setHovered] = useState(false);
  const active = trigger === "scroll" ? inView : trigger === "hover" ? hovered : true;

  const pieces = useMemo(() => {
    if (splitBy === "line") return text.split("\n").map((line) => line || "\u00a0");
    if (splitBy === "word") return text.split(/\s+/).filter(Boolean);
    return text.split("\n").flatMap((line) => splitGraphemes(line));
  }, [text, splitBy]);

  const lines = useMemo(() => {
    if (splitBy !== "line") return null;
    return pieces;
  }, [pieces, splitBy]);

  useEffect(() => {
    const root = ref.current;
    if (!root || !active) return;
    const nodes = pieceRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!nodes.length) return;

    const easeFn = EASES[ease] ?? EASES["power3.out"];
    const foldEase = (t: number) => t * t;
    const total = duration + (nodes.length - 1) * safeStagger;
    const angle = reduced ? 0 : foldStyle === "flip" ? 180 : safeAngle;
    const crease = reduced ? 0 : safeCrease;
    const refold = hoverRefold && !reduced ? safeRefold : 0;
    const lift = foldStyle === "flip" && !reduced ? 0.45 : 0;
    const slatDelay = 0.24;

    const delayFor = (index: number) => {
      if (staggerFrom === "end") return (nodes.length - 1 - index) * safeStagger;
      if (staggerFrom === "center") return Math.abs(index - (nodes.length - 1) / 2) * safeStagger;
      return index * safeStagger;
    };

    nodes.forEach((node, index) => {
      node.style.transformOrigin = foldStyle === "flip" ? "50% 50%" : config.origin;
      node.style.backfaceVisibility = foldStyle === "flip" ? "visible" : "hidden";
      node.dataset.delay = String(delayFor(index));
    });

    let frame = 0;
    let start = performance.now();
    let phase: "in" | "out" = "in";
    let phaseStart = start;
    let pointer: { x: number; y: number } | null = null;
    let centers: { x: number; y: number }[] = [];
    let aims = nodes.map(() => 0);
    let refolds = nodes.map(() => 0);

    const measure = () => {
      const box = root.getBoundingClientRect();
      centers = nodes.map((node) => {
        const rect = node.getBoundingClientRect();
        return { x: rect.left - box.left + rect.width / 2, y: rect.top - box.top + rect.height / 2 };
      });
    };

    const render = (now: number) => {
      const elapsed = (now - phaseStart) / 1000;
      nodes.forEach((node, index) => {
        const delay = Number(node.dataset.delay ?? 0);
        const local = clamp((elapsed - delay) / Math.max(0.01, duration), 0, 1);
        const open = easeFn(local);
        const close = phase === "out" ? foldEase(clamp((elapsed - delay) / Math.max(0.01, duration * 0.75), 0, 1)) : 0;
        const progress = open * (1 - close);
        const tilt = refolds[index] * refold;
        const turn = `${config.axis}(${config.sign * ((1 - progress) * angle + tilt)}deg)`;

        if (foldStyle === "blinds") {
          const slats = [slatRefs.current[index * 2], slatRefs.current[index * 2 + 1]];
          node.style.opacity = "1";
          slats.forEach((slat, slatIndex) => {
            if (!slat) return;
            const offset = slatIndex * slatDelay;
            const part = clamp((progress - offset) / (1 - slatDelay), 0, 1);
            slat.style.transform = `${config.axis}(${config.sign * ((1 - part) * angle + tilt)}deg)`;
            slat.style.opacity = String(clamp(part, 0, 1));
          });
        } else {
          const rise = lift * Math.sin(Math.PI * clamp(progress, 0, 1));
          node.style.transform =
            rise > 0.001 ? `translateZ(${rise}em) ${turn}` : turn;
          node.style.opacity = String(clamp(progress, 0, 1));
        }
        const shade = creaseRefs.current[index];
        if (shade) shade.style.opacity = String(crease * clamp(1 - progress + tilt / 90, 0, 1));
      });
    };

    const tick = (now: number) => {
      frame = 0;
      if (pointer) {
        const box = root.getBoundingClientRect();
        if (!centers.length) measure();
        aims = nodes.map((_, index) => {
          const center = centers[index];
          if (!center) return 0;
          const distance =
            Math.hypot(box.left + center.x - pointer!.x, box.top + center.y - pointer!.y) / safeRadius;
          return distance < 1 ? 1 - distance * distance * (3 - 2 * distance) : 0;
        });
      }
      refolds = refolds.map((value, index) => value + (aims[index] - value) * 0.18);

      render(now);

      const elapsed = (now - phaseStart) / 1000;
      if (phase === "in" && elapsed > total + safeDelay && trigger === "loop") {
        phase = "out";
        phaseStart = now;
      } else if (phase === "out" && elapsed > duration * 0.75 + (nodes.length - 1) * safeStagger + 0.2) {
        phase = "in";
        phaseStart = now;
      }

      const settling = refolds.some((value, index) => Math.abs(value - aims[index]) > 0.001);
      const running = phase === "in" ? elapsed < total + 0.1 : true;
      if (running || settling || pointer) frame = requestAnimationFrame(tick);
    };

    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      measure();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      pointer = null;
      aims = nodes.map(() => 0);
      if (!frame) frame = requestAnimationFrame(tick);
    };

    if (refold) {
      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
    }

    phaseStart = performance.now();
    start = phaseStart;
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      nodes.forEach((node) => {
        node.style.transform = "";
        node.style.opacity = "";
      });
      void start;
    };
  }, [
    active,
    config,
    duration,
    ease,
    foldStyle,
    hoverRefold,
    reduced,
    ref,
    safeAngle,
    safeCrease,
    safeDelay,
    safeRadius,
    safeRefold,
    safeStagger,
    staggerFrom,
    trigger,
  ]);

  let index = 0;
  const renderPiece = (content: string, key: string) => {
    const i = index++;
    const common = {
      ref: (node: HTMLSpanElement | null) => {
        pieceRefs.current[i] = node;
      },
      className: "relative inline-block will-change-transform",
      style: {
        opacity: startsFolded ? 0 : 1,
        transformOrigin: foldStyle === "flip" ? "50% 50%" : config.origin,
      } as CSSProperties,
    };

    if (foldStyle === "blinds") {
      return (
        <span key={key} className="relative inline-block">
          <span {...common}>
            <span
              ref={(node) => {
                slatRefs.current[i * 2] = node;
              }}
              className="inline-block [clip-path:inset(-40%_-20%_50%_-20%)] [transform-origin:50%_25%]"
            >
              {content}
            </span>
            <span
              ref={(node) => {
                slatRefs.current[i * 2 + 1] = node;
              }}
              className="absolute top-0 left-0 inline-block [clip-path:inset(50%_-20%_-40%_-20%)] [transform-origin:50%_75%]"
            >
              {content}
            </span>
            <span
              ref={(node) => {
                creaseRefs.current[i] = node;
              }}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent_45%,rgb(0_0_0/0.55)_50%,transparent_55%)] opacity-0"
            />
          </span>
        </span>
      );
    }

    return (
      <span key={key} className="relative inline-block">
        <span {...common}>{content}</span>
        <span
          ref={(node) => {
            creaseRefs.current[i] = node;
          }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.5),transparent_55%)] opacity-0"
        />
      </span>
    );
  };

  const body = lines
    ? lines.map((line, i) => (
        <span key={`line-${i}`} className="block">
          {renderPiece(line, `l-${i}`)}
        </span>
      ))
    : text.split("\n").map((line, li) => (
        <span key={`line-${li}`} className="block">
          {splitBy === "word"
            ? line
                .split(/\s+/)
                .filter(Boolean)
                .map((word, wi) => (
                  <span key={`w-${li}-${wi}`}>
                    <span className="inline-block whitespace-nowrap">
                      {renderPiece(word, `w-${li}-${wi}`)}
                    </span>
                    {wi < line.split(/\s+/).filter(Boolean).length - 1 ? " " : ""}
                  </span>
                ))
            : splitGraphemes(line).map((char, ci) => (
                <span key={`c-${li}-${ci}`} className="inline-block whitespace-nowrap">
                  {renderPiece(char === " " ? "\u00a0" : char, `c-${li}-${ci}`)}
                </span>
              ))}
        </span>
      ));

  return (
    <span
      ref={ref}
      className={`inline-block ${className ?? ""}`.trim()}
      style={{
        fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
        fontWeight,
        color,
        perspective: `${Math.max(120, perspective)}px`,
        ...style,
      }}
      onPointerEnter={trigger === "hover" ? () => setHovered(true) : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="inline-block [transform-style:preserve-3d]">
        {body}
      </span>
    </span>
  );
}
