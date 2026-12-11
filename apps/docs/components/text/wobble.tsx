"use client";

import {
  createElement,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
} from "react";
import { ICON_PATHS, ICON_STROKE, runsOf, spokenText, type IconName } from "./icons";

type WobbleProps = {
  text?: string;
  as?: ElementType;
  color?: string;
  weight?: number;
  amount?: number;
  scale?: number;
  speed?: number;
  /** Which way the waves move. */
  axis?: "both" | "horizontal" | "vertical";
  interactive?: boolean;
  fps?: number;
  /** Cap for the type size in px, so it reads like a line of text, not a poster. */
  maxSize?: number;
  className?: string;
  style?: CSSProperties;
};

const VERT = `attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `precision mediump float;
uniform sampler2D uTex;
uniform float uTime;
uniform float uAmount;
uniform float uScale;
uniform vec2 uPointer;
uniform float uPointerOn;
uniform vec2 uAxis;
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  float t = uTime;
  float a = uAmount;
  float s = uScale;

  float dx = sin(uv.y * 5.0 * s + t * 0.85) * 0.010 * a
           + sin(uv.y * 11.0 * s - t * 1.25) * 0.005 * a;
  float dy = sin(uv.x * 4.5 * s - t * 0.65) * 0.016 * a
           + sin(uv.x * 9.0 * s + t * 1.05) * 0.007 * a;

  vec2 p = uv + vec2(dx, dy) * uAxis;

  if (uPointerOn > 0.5) {
    vec2 d = uv - uPointer;
    float r = length(d);
    p -= normalize(d + 0.0001) * 0.045 * a * exp(-r * r * 22.0);
  }

  vec4 c = texture2D(uTex, p);
  gl_FragColor = c;
}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function Wobble({
  text = "swash",
  as = "h2",
  color = "currentColor",
  weight = 800,
  amount = 1,
  scale = 1,
  speed = 1,
  axis = "both",
  interactive = true,
  fps = 60,
  maxSize = 0,
  className,
  style,
}: WobbleProps) {
  const hostRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true });
    if (!gl) {
      setFallback(true);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setFallback(true);
      return;
    }
    const program = gl.createProgram();
    if (!program) {
      setFallback(true);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setFallback(true);
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, "uTex");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uAmount = gl.getUniformLocation(program, "uAmount");
    const uScale = gl.getUniformLocation(program, "uScale");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uPointerOn = gl.getUniformLocation(program, "uPointerOn");
    const uAxis = gl.getUniformLocation(program, "uAxis");

    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);

    const off = document.createElement("canvas");
    const ctx = off.getContext("2d");
    if (!ctx) {
      setFallback(true);
      return;
    }

    const resolveColor = (value: string) => {
      if (!value || value === "currentColor") return getComputedStyle(host).color;
      const probe = document.createElement("span");
      probe.style.color = value;
      probe.style.display = "none";
      host.appendChild(probe);
      const out = getComputedStyle(probe).color;
      probe.remove();
      return out || value;
    };

    let raf = 0;
    let disposed = false;
    const start = performance.now();
    let last = 0;
    let pointer = { x: 0.5, y: 0.5, on: false };
    let visible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const drawText = () => {
      if (disposed) return;
      const rect = host.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);

      off.width = Math.round(width * dpr);
      off.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cs = getComputedStyle(host);
      const family = cs.fontFamily || "sans-serif";
      const lines = text.split("\n");
      const pad = 8;
      const spacing = cs.letterSpacing === "normal" ? 0 : parseFloat(cs.letterSpacing) || 0;

      const GAP = 0.14;
      const ICON = 1;
      const measureLine = (px: number, line: string) => {
        ctx.font = `${weight} ${px}px ${family}`;
        let w = 0;
        for (const run of runsOf(line)) {
          w +=
            run.kind === "text"
              ? ctx.measureText(run.value).width + spacing * run.value.length
              : px * (ICON + GAP * 2);
        }
        return w;
      };

      const measure = (px: number) => {
        let max = 0;
        for (const line of lines) {
          const w = measureLine(px, line);
          if (w > max) max = w;
        }
        return max;
      };

      let size = height / lines.length;
      if (maxSize > 0) size = Math.min(size, maxSize);
      let w = measure(size);
      const maxW = (width - pad * 2) * 0.94;
      if (w > maxW && w > 0) {
        size = size * (maxW / w);
        w = measure(size);
      }


      const ink = resolveColor(color);
      ctx.fillStyle = ink;
      ctx.strokeStyle = ink;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.font = `${weight} ${size}px ${family}`;
      if ("letterSpacing" in ctx) {
        (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacing}px`;
      }

      const drawIcon = (name: IconName, cx: number, cy: number, box: number) => {
        const s = box / 24;
        ctx.save();
        ctx.translate(cx - box / 2, cy - box / 2);
        ctx.scale(s, s);
        ctx.lineWidth = ICON_STROKE * 1.4;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (const d of ICON_PATHS[name]) ctx.stroke(new Path2D(d));
        ctx.restore();
      };

      const drawLine = (line: string, cy: number) => {
        let x = width / 2 - measureLine(size, line) / 2;
        for (const run of runsOf(line)) {
          if (run.kind === "text") {
            ctx.fillText(run.value, x, cy);
            x += ctx.measureText(run.value).width + spacing * run.value.length;
          } else {
            x += size * GAP;
            drawIcon(run.name, x + (size * ICON) / 2, cy, size * ICON);
            x += size * (ICON + GAP);
          }
        }
      };

      const lineHeight = size * 1.02;
      const total = lineHeight * lines.length;
      const top = height / 2 - total / 2 + lineHeight / 2;
      lines.forEach((line, i) => {
        drawLine(line, top + i * lineHeight);
      });

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const paint = (t: number) => {
      if (disposed) return;
      gl.uniform1f(uTime, t);
      gl.uniform1f(uAmount, amount);
      gl.uniform1f(uScale, scale);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uPointerOn, pointer.on && interactive ? 1 : 0);
      gl.uniform2f(uAxis, axis === "vertical" ? 0 : 1, axis === "horizontal" ? 0 : 1);
      gl.uniform1i(uTex, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const render = (now: number) => {
      raf = requestAnimationFrame(render);
      if (disposed || !visible) return;
      const interval = 1000 / Math.max(1, fps);
      if (now - last < interval) return;
      last = now;
      paint(((now - start) / 1000) * speed);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer = {
        x: (event.clientX - rect.left) / rect.width,
        y: (event.clientY - rect.top) / rect.height,
        on: true,
      };
    };
    const onLeave = () => {
      pointer.on = false;
    };
    const onVisibility = () => {
      visible = !document.hidden;
    };

    const currentTime = () => ((performance.now() - start) / 1000) * speed;

    const ro = new ResizeObserver(() => {
      drawText();
      paint(currentTime());
    });
    ro.observe(host);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(host);

    const onLost = (event: Event) => {
      event.preventDefault();
      setFallback(true);
    };

    host.addEventListener("pointermove", onPointer);
    host.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("webglcontextlost", onLost);
    document.addEventListener("visibilitychange", onVisibility);

    drawText();
    paint(0);
    if (document.fonts?.ready) {
      document.fonts.ready
        .then(() => {
          drawText();
          paint(currentTime());
        })
        .catch(() => {});
    }
    raf = requestAnimationFrame(render);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onPointer);
      host.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
      gl.deleteTexture(texture);
    };
  }, [text, color, weight, amount, scale, speed, axis, interactive, fps, maxSize]);

  return createElement(
    as,
    {
      ref: hostRef,
      className: `relative block ${className ?? ""}`.trim(),
      style,
    },
    <span key="label" className="sr-only">
      {spokenText(text)}
    </span>,
    <canvas
      key="canvas"
      ref={canvasRef}
      aria-hidden="true"
      className={fallback ? "hidden" : "block h-full w-full"}
    />,
    <span
      key="text"
      aria-hidden="true"
      className={
        fallback
          ? "block"
          : "pointer-events-none absolute inset-0 flex items-center justify-center opacity-0"
      }
    >
      {text}
    </span>,
  );
}
