"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type Variant =
  | "wavy"
  | "underline"
  | "doubleUnderline"
  | "dottedUnderline"
  | "line"
  | "arrow"
  | "highlight"
  | "circle"
  | "box"
  | "bracket"
  | "strikethrough"
  | "crossOut";

type AnnotatedTextProps = {
  children?: ReactNode;
  variant?: Variant;
  color?: string;
  delay?: number;
  duration?: number;
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
};

const COLORS: Record<Variant, string> = {
  wavy: "#f59e0b",
  underline: "#38bdf8",
  doubleUnderline: "#a78bfa",
  dottedUnderline: "#34d399",
  line: "#fb7185",
  arrow: "#38bdf8",
  highlight: "#facc15",
  circle: "#f472b6",
  box: "#60a5fa",
  bracket: "#a78bfa",
  strikethrough: "#f87171",
  crossOut: "#fb923c",
};

const wave = (w: number, h: number) => {
  const y = h + 4;
  const step = Math.max(10, w / 10);
  let d = `M 0 ${y}`;
  for (let x = 0; x < w; x += step) {
    d += ` Q ${x + step / 2} ${y - 5} ${Math.min(w, x + step)} ${y}`;
  }
  return d;
};

export function AnnotatedText({
  children,
  variant = "wavy",
  color,
  delay = 0,
  duration = 0.65,
  animate = true,
  className,
  style,
}: AnnotatedTextProps) {
  const host = useRef<HTMLSpanElement | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [on, setOn] = useState(!animate);

  useLayoutEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => setBox({ w: el.offsetWidth, h: el.offsetHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [children, variant]);

  useEffect(() => {
    if (!animate) {
      setOn(true);
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOn(true);
      return;
    }
    setOn(false);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, [animate, variant]);

  const w = box.w;
  const h = box.h;
  const pad = Math.max(6, h * 0.16);
  const vw = Math.max(1, w + pad * 2);
  const vh = Math.max(1, h + pad * 2);
  const ink = color ?? COLORS[variant];
  const draw = {
    fill: "none",
    stroke: ink,
    strokeWidth: Math.max(1.6, h * 0.035),
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    pathLength: 1,
    strokeDasharray: 1,
    strokeDashoffset: on ? 0 : 1,
    className: "transition-[stroke-dashoffset] ease-[cubic-bezier(0.33,1,0.68,1)]",
    style: {
      transitionDuration: `${duration}s`,
      transitionDelay: `${delay}s`,
    },
  };

  const shapes: ReactNode[] = [];
  if (w > 0 && h > 0) {
    if (variant === "wavy") {
      shapes.push(<path key="p" d={wave(w, h - 6)} {...draw} />);
    } else if (variant === "underline") {
      shapes.push(
        <path key="p" d={`M 0 ${h + 2} C ${w * 0.3} ${h + 6}, ${w * 0.7} ${h - 1}, ${w} ${h + 3}`} {...draw} />,
      );
    } else if (variant === "doubleUnderline") {
      shapes.push(
        <path key="a" d={`M 0 ${h + 1} C ${w * 0.3} ${h + 4}, ${w * 0.7} ${h - 1}, ${w} ${h + 2}`} {...draw} />,
        <path key="b" d={`M 0 ${h + 7} C ${w * 0.35} ${h + 10}, ${w * 0.65} ${h + 4}, ${w} ${h + 8}`} {...draw} />,
      );
    } else if (variant === "dottedUnderline") {
      shapes.push(<path key="p" d={`M 0 ${h + 3} L ${w} ${h + 3}`} {...draw} strokeDasharray="0.02 0.03" />);
    } else if (variant === "line") {
      shapes.push(<path key="p" d={`M -4 ${h + 6} L ${w + 4} ${h + 4}`} {...draw} />);
    } else if (variant === "arrow") {
      shapes.push(
        <path key="p" d={`M 0 ${h + 6} C ${w * 0.4} ${h + 12}, ${w * 0.7} ${h + 2}, ${w + 6} ${h - 2}`} {...draw} />,
        <path key="q" d={`M ${w - 2} ${h - 10} L ${w + 6} ${h - 2} L ${w - 8} ${h + 1}`} {...draw} />,
      );
    } else if (variant === "highlight") {
      shapes.push(
        <path
          key="p"
          d={`M -4 ${h * 0.72} L ${w + 4} ${h * 0.66}`}
          stroke={ink}
          strokeWidth={h * 0.62}
          strokeLinecap="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={on ? 0 : 1}
          opacity={0.28}
          className="transition-[stroke-dashoffset] ease-[cubic-bezier(0.33,1,0.68,1)]"
          style={{ transitionDuration: `${duration}s`, transitionDelay: `${delay}s` }}
        />
      );
    } else if (variant === "circle") {
      shapes.push(
        <path
          key="p"
          d={`M ${w * 0.5} 2 C ${w * 1.02} 0, ${w * 1.04} ${h}, ${w * 0.5} ${h - 2} C ${-w * 0.04} ${h}, ${-w * 0.02} 2, ${w * 0.5} 2`}
          {...draw}
        />,
      );
    } else if (variant === "box") {
      shapes.push(
        <rect key="p" x={-4} y={-4} width={w + 8} height={h + 8} rx={6} {...draw} />,
      );
    } else if (variant === "bracket") {
      shapes.push(
        <path key="a" d={`M 2 ${-2} L -2 ${h / 2} L 2 ${h + 2}`} {...draw} />,
        <path key="b" d={`M ${w - 2} ${-2} L ${w + 2} ${h / 2} L ${w - 2} ${h + 2}`} {...draw} />,
      );
    } else if (variant === "strikethrough") {
      shapes.push(<path key="p" d={`M -4 ${h * 0.55} L ${w + 4} ${h * 0.5}`} {...draw} />);
    } else if (variant === "crossOut") {
      shapes.push(
        <path key="a" d={`M -2 ${h + 2} L ${w + 2} ${-2}`} {...draw} />,
        <path key="b" d={`M -2 ${-2} L ${w + 2} ${h + 2}`} {...draw} />,
      );
    }
  }

  return (
    <span className={`relative inline-block ${className ?? ""}`.trim()} style={style}>
      <span ref={host} className="relative z-10">
        {children}
      </span>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute overflow-visible"
        style={{ left: -pad, top: -pad, width: vw, height: vh }}
        viewBox={`${-pad} ${-pad} ${vw} ${vh}`}
      >
        {shapes}
      </svg>
    </span>
  );
}
