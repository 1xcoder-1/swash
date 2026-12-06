"use client";

import type { CSSProperties, ElementType, ReactNode } from "react";

/** The way the striped shadow travels behind the words. */
export type ShadowDirection = "up" | "down" | "left" | "right";

const ANIMATION: Record<ShadowDirection, string> = {
  up: "line-shadow-up 15s linear infinite",
  down: "line-shadow-down 15s linear infinite",
  left: "line-shadow-left 15s linear infinite",
  right: "line-shadow-right 15s linear infinite",
};

export type LineShadowTextProps = {
  children: ReactNode;
  /** Colour of the striped shadow. */
  shadowColor?: string;
  /** The way the stripes move; up matches the original 45° sweep. */
  direction?: ShadowDirection;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
};

/**
 * Type with a second copy behind it, cut into 45° stripes that slide across the
 * letters. The stripes are clipped to the text, so the shadow keeps the exact
 * shape of the words.
 */
export function LineShadowText({
  children,
  shadowColor = "black",
  direction = "up",
  as: Tag = "span",
  className,
  style,
}: LineShadowTextProps) {
  const text = typeof children === "string" ? children : "";

  return (
    <Tag
        data-text={text}
        className={`line-shadow relative z-0 inline-flex after:absolute after:top-[0.04em] after:left-[0.04em] after:-z-10 after:bg-clip-text after:text-transparent after:content-[attr(data-text)] ${className ?? ""}`.trim()}
        style={
          {
            "--shadow-color": shadowColor,
            "--line-shadow-animation": ANIMATION[direction],
            ...style,
          } as CSSProperties
        }
      >
      {children}
    </Tag>
  );
}

export default LineShadowText;
