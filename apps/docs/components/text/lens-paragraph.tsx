"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

type LensParagraphProps = {
  children?: ReactNode;
  zoom?: number;
  size?: number;
  className?: string;
  style?: CSSProperties;
};

const TEXT = "text-[15px] leading-[1.7] text-pretty";

/** A paragraph with a round lens that magnifies the words under the pointer. */
export function LensParagraph({
  children = "Good motion is the part of a design that people feel before they ever stop to read it. The words stay still and the lens does the talking.",
  zoom = 1.45,
  size = 150,
  className,
  style,
}: LensParagraphProps) {
  const host = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);
  const lens = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const rectRef = useRef({ left: 0, top: 0 });
  const raf = useRef(0);
  const hovering = useRef(false);
  const [active, setActive] = useState(false);
  const [box, setBox] = useState({ w: 0, h: 0 });

  const draw = () => {
    const { left, top } = rectRef.current;
    const { x, y } = current.current;
    if (lens.current) {
      lens.current.style.transform = `translate3d(${x - size / 2}px, ${y - size / 2}px, 0)`;
    }
    if (copy.current) {
      copy.current.style.transform = `translate(${size / 2 + (left - x) * zoom}px, ${size / 2 + (top - y) * zoom}px) scale(${zoom})`;
    }
  };

  const loop = () => {
    const ease = 0.18;
    current.current.x += (target.current.x - current.current.x) * ease;
    current.current.y += (target.current.y - current.current.y) * ease;
    draw();
    const close =
      Math.abs(target.current.x - current.current.x) < 0.3 &&
      Math.abs(target.current.y - current.current.y) < 0.3;
    raf.current = close ? 0 : requestAnimationFrame(loop);
  };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const read = () => {
      const t = text.current;
      if (!t) return;
      setBox({ w: t.clientWidth, h: t.clientHeight });
      draw();
    };
    const onScroll = () => {
      const t = text.current;
      if (!t) return;
      const rect = t.getBoundingClientRect();
      rectRef.current = { left: rect.left, top: rect.top };
      draw();
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll, true);
      cancelAnimationFrame(raf.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size, zoom]);

  const move = (event: React.PointerEvent<HTMLParagraphElement>) => {
    const rect = text.current?.getBoundingClientRect();
    if (!rect) return;
    rectRef.current = { left: rect.left, top: rect.top };
    target.current = { x: event.clientX, y: event.clientY };
    if (!hovering.current) {
      hovering.current = true;
      current.current = { x: event.clientX, y: event.clientY };
      setActive(true);
      draw();
    }
    if (!raf.current) raf.current = requestAnimationFrame(loop);
  };

  const leave = () => {
    hovering.current = false;
    setActive(false);
  };

  return (
    <div
      ref={host}
      className={`relative isolate ${className ?? ""}`.trim()}
      style={style}
    >
      <p
        ref={text}
        className={`${TEXT} text-muted-foreground`}
        onPointerEnter={move}
        onPointerMove={move}
        onPointerLeave={leave}
      >
        {children}
      </p>

      <div
        ref={lens}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[80] transition-opacity duration-300 ${
          active ? "opacity-100" : "opacity-0"
        }`}
        style={{ width: size, height: size }}
      >
        <div className="relative size-full overflow-hidden rounded-full shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_14%,transparent),0_18px_40px_-12px_rgb(0_0_0/0.45)]">
          <div className="absolute inset-0 bg-background/75 backdrop-blur-[2px]" />
          <div
            ref={copy}
            className="absolute top-0 left-0"
            style={{
              width: box.w || "100%",
              height: box.h || "100%",
              transformOrigin: "0 0",
            }}
          >
            <p className={`${TEXT} text-foreground`} style={{ width: box.w || undefined }}>
              {children}
            </p>
          </div>
          <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_10%,transparent),inset_0_10px_24px_rgb(255_255_255/0.12)]" />
        </div>
      </div>
    </div>
  );
}
