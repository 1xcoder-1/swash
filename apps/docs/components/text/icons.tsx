import { ArrowRight, Check, CircleCheck, Zap, type LucideIcon } from "lucide-react";
import { splitGraphemes } from "./graphemes";

/** A small set of drawn marks, in the style of a real icon set: one stroke weight, round ends. */
export type IconName = "check" | "arrow" | "zap" | "ring";

/** Paths on a 24 x 24 grid. The canvas renderer draws the same paths. */
export const ICON_PATHS: Record<IconName, string[]> = {
  check: ["M4.5 12.5 9.5 17.5 19.5 6.5"],
  arrow: ["M4 12h15", "M13 6l6 6-6 6"],
  zap: ["M13.5 2.5 4.5 14h6l-1 7.5 9-11.5h-6l1-7.5Z"],
  ring: ["M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0", "M8.2 12.3 10.8 14.9 15.8 9.6"],
};

/** Stroke width on the 24 x 24 grid. */
export const ICON_STROKE = 1.7;

/** The Lucide icon behind each token. One set, one stroke weight. */
const LUCIDE: Record<IconName, LucideIcon> = {
  check: Check,
  arrow: ArrowRight,
  zap: Zap,
  ring: CircleCheck,
};

const LABELS: Record<IconName, string> = {
  check: "done",
  arrow: "next",
  zap: "fast",
  ring: "complete",
};

/** Tokens you can put inside the text, e.g. "Ship it {check}". */
export const ICON_TOKENS: Record<string, IconName> = {
  "{check}": "check",
  "{arrow}": "arrow",
  "{zap}": "zap",
  "{ring}": "ring",
};

export function InlineIcon({ name, className }: { name: IconName; className?: string }) {
  const Icon = LUCIDE[name];
  return (
    <Icon
      aria-hidden="true"
      strokeWidth={2}
      className={`mx-[0.14em] inline-block h-[1em] w-[1em] shrink-0 align-[-0.125em] ${className ?? ""}`.trim()}
    />
  );
}

export type TextToken = { kind: "char"; ch: string } | { kind: "icon"; name: IconName };

/** Split one line into single letters and icon tokens. Emoji stay whole. */
export function tokenizeLine(line: string): TextToken[] {
  const out: TextToken[] = [];
  for (const part of line.split(/(\{[a-z]+\})/)) {
    if (!part) continue;
    const icon = ICON_TOKENS[part];
    if (icon) {
      out.push({ kind: "icon", name: icon });
      continue;
    }
    for (const ch of splitGraphemes(part)) out.push({ kind: "char", ch });
  }
  return out;
}

/** The line with icon tokens swapped for a stand-in letter, for a size shadow. */
export function plainText(line: string) {
  return line.replace(/\{[a-z]+\}/g, "M");
}

/** The line as words, with icon tokens read out as plain words. */
export function spokenText(line: string) {
  return line.replace(/\{([a-z]+)\}/g, (_m, key: string) => LABELS[key as IconName] ?? "");
}

/** Split a line into runs of text and icons, for a canvas that draws both. */
export function runsOf(line: string): ({ kind: "text"; value: string } | { kind: "icon"; name: IconName })[] {
  const runs: ({ kind: "text"; value: string } | { kind: "icon"; name: IconName })[] = [];
  for (const part of line.split(/(\{[a-z]+\})/)) {
    if (!part) continue;
    const icon = ICON_TOKENS[part];
    if (icon) {
      runs.push({ kind: "icon", name: icon });
      continue;
    }
    const last = runs[runs.length - 1];
    if (last?.kind === "text") last.value += part;
    else runs.push({ kind: "text", value: part });
  }
  return runs;
}
