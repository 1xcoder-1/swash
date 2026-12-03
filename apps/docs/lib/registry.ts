export type Control =
  | { kind: "text"; key: string; label: string; value: string }
  | {
      kind: "range";
      key: string;
      label: string;
      min: number;
      max: number;
      step: number;
      value: number;
      suffix?: string;
      digits?: number;
    }
  | { kind: "seg"; key: string; label: string; options: string[]; value: string }
  | { kind: "bool"; key: string; label: string; value: boolean };

export type PropRow = {
  name: string;
  type: string;
  def: string;
  desc: string;
};

export type Example = {
  title: string;
  body?: string;
  demo: string;
};

export type ComponentDoc = {
  slug: string;
  name: string;
  isNew?: boolean;
  description: string;
  controls?: Control[];
  usage: string;
  paragraphs: string[];
  examples?: Example[];
  props: PropRow[];
};

export const INSTALL = (slug: string) => `pnpm dlx shadcn@latest add @swash/${slug}`;

export const ALL_DOCS: ComponentDoc[] = [
  {
    slug: "wobble",
    name: "Wobble",
    isNew: true,
    description:
      "Big type that won't sit still. A WebGL2 shader bends your words like jelly, so letters swell, stretch and sway as a slow field rolls through them, while their edges stay crisp.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "swash" },
      { kind: "range", key: "weight", label: "Weight", min: 100, max: 900, step: 100, value: 800 },
      { kind: "range", key: "amount", label: "Amount", min: 0, max: 2, step: 0.05, value: 1, digits: 2 },
      { kind: "range", key: "scale", label: "Scale", min: 0.4, max: 2, step: 0.05, value: 1, digits: 2 },
      { kind: "range", key: "speed", label: "Speed", min: 0, max: 3, step: 0.05, value: 1, digits: 2 },
      { kind: "seg", key: "axis", label: "Axis", options: ["both", "horizontal", "vertical"], value: "both" },
      { kind: "bool", key: "interactive", label: "Interactive", value: true },
    ],
    usage: `import { Wobble } from "@/components/swash/wobble"

<Wobble text="swash" as="h1" className="h-56 w-full" />`,
    paragraphs: [
      "Your words are drawn once in your own font, then the shader bends the space they sit in. A few slow waves run through it in different directions, one set moving the type up and down and one side to side, so the baseline ripples, letters grow taller and shorter, and stems lean and sway. Each wave swells and fades on its own, so the motion never visibly loops.",
      "However far a letter is stretched, its edge is rebuilt one pixel wide, so it stays as sharp as text rather than smudging. It uses the font, weight and letter spacing of the element, so your font classes and tracking change the lettering too.",
      "The real text stays in the page for screen readers and search, and the plain text shows instead if WebGL2 isn't available or the browser drops the GPU context. It pauses off-screen and in background tabs, and shows a still frame with reduced motion.",
    ],
    examples: [
      {
        title: "Brand colour",
        body: "Pass any CSS colour or theme token, here your primary colour.",
        demo: "wobble-brand",
      },
      {
        title: "Two lines",
        body: "A newline starts a new line: one full line and one short one, centred.",
        demo: "wobble-lines",
      },
      {
        title: "With emoji",
        body: "Emoji are drawn in the same pass, so they wobble with the letters.",
        demo: "wobble-emoji",
      },
      {
        title: "With icons",
        body: "A short token draws a real Lucide icon on the text baseline, with a gap on each side.",
        demo: "wobble-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"swash"', desc: "The words; \\n starts a new line" },
      { name: "as", type: "string", def: '"h2"', desc: 'The element that holds the real text, e.g. "h1" or "p"' },
      { name: "color", type: "string", def: '"currentColor"', desc: "Letter colour, any CSS colour or var()" },
      { name: "weight", type: "number", def: "800", desc: "Font weight (best with a variable font)" },
      { name: "amount", type: "number", def: "1", desc: "How strongly the letters warp, 0 to 2. 0 holds them still" },
      { name: "scale", type: "number", def: "1", desc: "Size of the waves. Bigger is broader and lazier" },
      { name: "speed", type: "number", def: "1", desc: "Animation speed multiplier. 0 freezes the warp" },
      { name: "axis", type: '"both" | "horizontal" | "vertical"', def: '"both"', desc: "Which way the waves move" },
      { name: "interactive", type: "boolean", def: "true", desc: "A soft bulge follows the pointer" },
      { name: "fps", type: "number", def: "60", desc: "Frame rate cap" },
      { name: "maxSize", type: "number", def: "0", desc: "Cap for the type size in px; 0 uses the full box" },
      { name: "className", type: "string", def: "—", desc: "Size it here; its font and tracking are used too" },
    ],
  },
  {
    slug: "blueprint",
    name: "Blue Print",
    isNew: true,
    description:
      "Type that draws itself the way a font editor shows it. Dashed metric guides rule in, four corner handles and two edge points mark a clean frame around the word, the outline draws itself, then each letter floods solid.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Swash" },
      { kind: "range", key: "size", label: "Size", min: 48, max: 200, step: 2, value: 120, suffix: "px" },
      { kind: "range", key: "speed", label: "Speed", min: 0.3, max: 3, step: 0.05, value: 1, digits: 2 },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.3, step: 0.01, value: 0.09, digits: 2 },
      { kind: "seg", key: "direction", label: "Draw from", options: ["left", "right", "middle"], value: "left" },
      { kind: "bool", key: "guides", label: "Guides", value: true },
    ],
    usage: `import { Blueprint } from "@/components/swash/blueprint"

<Blueprint text="Swash" />`,
    paragraphs: [
      "Each letter starts as nothing. Dashed metric lines rule in across the width: cap height, x-height and baseline. A frame of four corner squares and two hollow circles marks the space around the word, well clear of the letters. Then, letter by letter, the outline draws itself over a faint fill, and the letter floods solid while the guides, frame and outline fade away.",
      "It's one line of text in an SVG at size px, which scales down to fit a narrower box. Screen readers read the text. It starts when it scrolls into view, or on mount with trigger=\"mount\"; change its key to play it again. With reduced motion it shows the finished, solid text.",
    ],
    examples: [
      {
        title: "Ink on paper",
        body: "Pass any accent colour for the guides and points.",
        demo: "blueprint-ink",
      },
      {
        title: "With emoji",
        body: "Each emoji is one grapheme, so it draws and floods as one glyph.",
        demo: "blueprint-emoji",
      },
      {
        title: "With icons",
        body: "An icon is drawn in the same blue line, in its turn with the letters.",
        demo: "blueprint-icons",
      },
      {
        title: "Big draw",
        body: 'A larger word drawn from the middle, with direction="middle".',
        demo: "blueprint-big",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Swash"', desc: "The word to draw. {check}, {arrow}, {zap} and {ring} draw icons" },
      { name: "subtext", type: "string", def: "—", desc: "A smaller line under the word" },
      { name: "size", type: "number", def: "120", desc: "Type size in px; scales down to fit" },
      { name: "accent", type: "string", def: "theme", desc: "Colour of the guides, points and handles" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Colour the letter floods with" },
      { name: "speed", type: "number", def: "1", desc: "Animation speed multiplier" },
      { name: "stagger", type: "number", def: "0.09", desc: "Seconds between one letter and the next" },
      { name: "direction", type: '"left" | "right" | "middle"', def: '"left"', desc: "Where the drawing starts" },
      { name: "guides", type: "boolean", def: "true", desc: "Draw the metric guides" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Start on scroll, or straight away" },
    ],
  },
  {
    slug: "blur-reveal",
    name: "Blur Reveal",
    description:
      "Text that arrives a word at a time, each word fading up out of a soft blur as it scrolls into view.",
    controls: [
      {
        kind: "text",
        key: "text",
        label: "Text",
        value: "Each word arrives out of a soft blur, one after another.",
      },
      { kind: "seg", key: "by", label: "By", options: ["word", "letter"], value: "word" },
      { kind: "seg", key: "from", label: "From", options: ["bottom", "top", "left", "right", "middle", "none"], value: "bottom" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
      { kind: "range", key: "blur", label: "Blur", min: 0, max: 24, step: 1, value: 10, suffix: "px" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.005, value: 0.045, digits: 3 },
      { kind: "range", key: "duration", label: "Duration", min: 0.2, max: 2, step: 0.05, value: 0.7, digits: 2 },
    ],
    usage: `import { BlurReveal } from "@/components/swash/blur-reveal"

<BlurReveal
  text="Each word arrives out of a soft blur, one after another."
  className="text-3xl font-medium tracking-tight"
/>`,
    paragraphs: [
      "It renders a p by default and takes your own classes, so style it like any other text. Use as for a heading, and \\n for a new line.",
      "Each piece waits a little further down and a little softer than the one before it, then pulls into focus. The stagger is the gap between one piece and the next, and duration is how long a single piece takes.",
      "Put {check}, {arrow}, {zap} or {ring} in the text to draw a Lucide icon on the same baseline, with a gap on each side. Emoji stay whole as one piece. In letter mode an icon is still one piece, never split.",
      "Screen readers get the whole text at once, and with reduced motion the text simply shows, with no animation.",
    ],
    examples: [
      {
        title: "Letter by letter",
        body: "The same engine, cut into letters instead of words.",
        demo: "blur-letters",
      },
      {
        title: "With emoji",
        body: "A face at the end stays whole and lifts with its word.",
        demo: "blur-emoji",
      },
      {
        title: "From the left",
        body: "from picks the side the pieces travel from.",
        demo: "blur-left",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The text to reveal. \\n starts a new line" },
      { name: "as", type: "string", def: '"p"', desc: "The element to render" },
      { name: "by", type: '"word" | "letter"', def: '"word"', desc: "Reveal a word at a time, or a letter at a time" },
      { name: "from", type: '"top" | "bottom" | "left" | "right" | "middle" | "none"', def: '"bottom"', desc: "Where the pieces come from" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Reveal the text, or play the same move out" },
      { name: "distance", type: "number", def: "0.28", desc: "How far a piece travels, in em" },
      { name: "blur", type: "number", def: "10", desc: "How blurred each piece starts, in px" },
      { name: "stagger", type: "number", def: "0.045", desc: "Seconds between one piece and the next" },
      { name: "duration", type: "number", def: "0.7", desc: "Seconds each piece takes" },
      { name: "delay", type: "number", def: "0", desc: "Seconds before the first piece starts" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Play on scroll, or as soon as it mounts" },
      { name: "once", type: "boolean", def: "true", desc: "Only play the first time it comes into view" },
    ],
  },
  {
    slug: "resolve",
    name: "Resolve",
    isNew: true,
    description:
      "Text that comes into focus as it's read. The passage waits as a soft haze and a focus front moves through it word by word, with marks that draw themselves in.",
    controls: [
      {
        kind: "text",
        key: "text",
        label: "Text",
        value:
          "Reviewed 6 files across auth and billing,\n{check} tests pass on all three runners.",
      },
      { kind: "range", key: "speed", label: "Speed", min: 1, max: 40, step: 1, value: 10, suffix: " w/s" },
      { kind: "range", key: "blur", label: "Blur", min: 0, max: 20, step: 1, value: 8, suffix: "px" },
      { kind: "range", key: "spread", label: "Spread", min: 0, max: 20, step: 1, value: 6 },
      { kind: "range", key: "haze", label: "Haze", min: 0, max: 1, step: 0.01, value: 0.32, digits: 2 },
      { kind: "seg", key: "direction", label: "From", options: ["forward", "reverse", "middle"], value: "forward" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
    ],
    usage: `import { Resolve } from "@/components/swash/resolve"

<Resolve
  className="text-2xl font-medium"
  text="Reviewed 6 files across auth and billing,\n{check} tests pass on all three runners."
/>`,
    paragraphs: [
      "The whole passage is on the page from the first frame, as a soft haze. A focus front moves through it a word at a time: the words behind it are sharp, the next few are half clear, and the rest stay hazy. Nothing moves, so the block never changes size.",
      "The front lingers a beat on commas, longer on full stops, and on every mark, so it reads like something being checked rather than typed. speed is how many plain words the front passes a second. blur is how blurred the far text is, and haze how visible it stays, from 0 to 1. spread is how many words ahead the haze takes to thicken.",
      "Write {check}, {cross} or {dot} in the text for a green check, a red cross or an amber dot, all drawn from the Lucide set. Each one draws itself in with a small pop as the front reaches it. \\n breaks a line.",
      "Tokens like {ring}, {zap}, {arrow} and {check} also draw a plain icon on the text baseline, with a gap on each side.",
      "Append to text and the front carries on into the new words, whether or not it had already finished, so it works on output that arrives in pieces. Words already in focus stay in focus.",
    ],
    examples: [
      {
        title: "Forward",
        body: 'direction="forward" starts the focus at the first word.',
        demo: "resolve-forward",
      },
      {
        title: "Reverse",
        body: 'direction="reverse" starts at the last word and moves back.',
        demo: "resolve-reverse",
      },
      {
        title: "Middle",
        body: 'direction="middle" opens out from the centre, both ways.',
        demo: "resolve-middle",
      },
      {
        title: "In",
        body: 'mode="in" brings the words into focus.',
        demo: "resolve-in",
      },
      {
        title: "Out",
        body: 'mode="out" starts sharp and takes the words back out.',
        demo: "resolve-out",
      },
      {
        title: "With emoji",
        body: "A face at the end stays whole and sharpens with its own word.",
        demo: "resolve-emoji",
      },
      {
        title: "With icons",
        body: "One token at the end draws a Lucide icon as the front reaches it.",
        demo: "resolve-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The text, with {check}, {cross}, {dot}, or an icon token" },
      { name: "as", type: "string", def: '"p"', desc: "The element to render" },
      { name: "speed", type: "number", def: "10", desc: "Words per second the front moves" },
      { name: "blur", type: "number", def: "8", desc: "How blurred the text ahead is, in px" },
      { name: "spread", type: "number", def: "6", desc: "How many words ahead the haze thickens" },
      { name: "haze", type: "number", def: "0.32", desc: "How visible the far text stays, 0 to 1" },
      { name: "direction", type: '"forward" | "reverse" | "middle"', def: '"forward"', desc: "Which end comes into focus first" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Focus the words in, or take them back out" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Start on scroll, or straight away" },
      { name: "delay", type: "number", def: "0", desc: "Seconds before the front starts" },
      { name: "once", type: "boolean", def: "true", desc: "Only play the first time it comes into view" },
      { name: "onComplete", type: "() => void", def: "—", desc: "Called when the front reaches the end" },
    ],
  },
  {
    slug: "roll-reveal",
    name: "Roll Reveal",
    description:
      "Text that rolls up into place a word at a time, each word rising through an invisible line as it scrolls into view.",
    controls: [
      {
        kind: "text",
        key: "text",
        label: "Text",
        value: "Each Word Rolls Up Into Place, One After Another.",
      },
      { kind: "seg", key: "by", label: "By", options: ["word", "letter"], value: "word" },
      { kind: "seg", key: "from", label: "From", options: ["bottom", "top", "left", "right", "middle"], value: "bottom" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
      { kind: "range", key: "roll", label: "Roll", min: 0, max: 90, step: 1, value: 35, suffix: "°" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.005, value: 0.05, digits: 3 },
      { kind: "range", key: "duration", label: "Duration", min: 0.2, max: 2, step: 0.05, value: 0.8, digits: 2 },
    ],
    usage: `import { RollReveal } from "@/components/swash/roll-reveal"

<RollReveal
  text="Each Word Rolls Up Into Place, One After Another."
  className="text-3xl font-medium tracking-tight"
/>`,
    paragraphs: [
      "It renders a p by default and takes your own classes, so style it like any other text. Use as for a heading, and \\n for a new line.",
      "Each word waits just below an invisible line and rises through it, tipping forward as if it's rolling over a drum. With by=\"letter\", words still never break across lines mid-word.",
      "Screen readers get the whole text at once, and with reduced motion the text simply shows, with no animation.",
    ],
    examples: [
      {
        title: "Letter by letter",
        body: "The same roll, cut into letters.",
        demo: "roll-letters",
      },
      {
        title: "With emoji",
        body: "Emoji roll in as one piece, never split.",
        demo: "roll-emoji",
      },
      {
        title: "With icons",
        body: "A drawn icon rolls in as one piece, with a gap on each side.",
        demo: "roll-icons",
      },
      {
        title: "From the right",
        body: "from=\"right\" rolls each piece in from the right edge.",
        demo: "roll-right",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The text to reveal. \\n starts a new line" },
      { name: "as", type: "string", def: '"p"', desc: "The element to render" },
      { name: "by", type: '"word" | "letter"', def: '"word"', desc: "Roll in a word at a time, or a letter at a time" },
      { name: "from", type: '"top" | "bottom" | "left" | "right" | "middle"', def: '"bottom"', desc: "The edge each piece rolls in from" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Roll the text in, or roll it back out" },
      { name: "roll", type: "number", def: "35", desc: "How far each piece tips back, in degrees" },
      { name: "stagger", type: "number", def: "0.05", desc: "Seconds between one piece and the next" },
      { name: "duration", type: "number", def: "0.8", desc: "Seconds each piece takes to roll in" },
      { name: "delay", type: "number", def: "0", desc: "Seconds before the first piece starts" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Play on scroll, or as soon as it mounts" },
      { name: "once", type: "boolean", def: "true", desc: "Only play the first time it comes into view" },
    ],
  },
  {
    slug: "typewriter",
    name: "Type Writer",
    description:
      "Text typed out a key at a time with a caret. Give it a list and it types each line, erases it and moves to the next.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Typed out a key at a time, like someone is there." },
      { kind: "seg", key: "from", label: "From", options: ["middle", "top", "bottom", "left", "right"], value: "middle" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
      { kind: "seg", key: "caret", label: "Caret", options: ["bar", "block", "underscore", "none"], value: "bar" },
      { kind: "range", key: "speed", label: "Speed (ms)", min: 10, max: 200, step: 5, value: 55 },
      { kind: "bool", key: "humanize", label: "Humanize", value: true },
    ],
    usage: `import { Typewriter } from "@/components/swash/typewriter"

<Typewriter text="Typed out a key at a time." className="text-3xl font-medium" />`,
    paragraphs: [
      "Give it one line to type it once. Or a list, and it types each one, holds it, erases it and moves on, round and round. A string can also hold its own lines, marked by \\n.",
      "With from, every new letter slides in softly from that edge, clears a small blur and settles. With mode=\"out\" the line types plainly, then leaves to that edge letter by letter. The default, from=\"middle\", keeps the plain typewriter look.",
      "Put {check}, {arrow}, {zap} or {ring} in the text to draw a real icon at that spot. Icons and emoji count as one piece, so they never split.",
      "It types with a steady rhythm: a gentle swing in the gaps and a short beat after punctuation. The caret stays solid while it types, blinks while it waits, and fades out smoothly when the text is done.",
      "Space for the longest line is held from the start, so nothing around it jumps. With reduced motion it shows the first line with no typing. Either way, screen readers get every line at once.",
    ],
    examples: [
      {
        title: "Cycling a list",
        body: "Three lines, typed, held, erased and typed again.",
        demo: "typewriter-list",
      },
      {
        title: "With emoji",
        body: "One line, and a face at the end. Emoji are typed whole, so you never see half a face.",
        demo: "typewriter-emoji",
      },
      {
        title: "With icons",
        body: "One token at the end draws one real icon, on the text baseline.",
        demo: "typewriter-icons",
      },
      {
        title: "From above",
        body: 'from="top" drops each letter into place.',
        demo: "typewriter-top",
      },
      {
        title: "From the left",
        body: 'from="left" slides each letter in from the left edge.',
        demo: "typewriter-left",
      },
      {
        title: "Leaving",
        body: 'mode="out" types the line, then takes it back out to the right.',
        demo: "typewriter-out",
      },
    ],
    props: [
      { name: "text", type: "string | string[]", def: "—", desc: "The text to type, or a list to type one after another. \\n starts a new line" },
      { name: "as", type: "string", def: '"p"', desc: "The element to render" },
      { name: "speed", type: "number", def: "55", desc: "Milliseconds per character while typing" },
      { name: "eraseSpeed", type: "number", def: "28", desc: "Milliseconds per character while erasing" },
      { name: "pause", type: "number", def: "1400", desc: "Milliseconds to hold a finished line" },
      { name: "delay", type: "number", def: "0", desc: "Milliseconds before typing starts" },
      { name: "loop", type: "boolean", def: "true", desc: "With a list, go back to the first and keep going" },
      { name: "humanize", type: "boolean", def: "true", desc: "A gentle swing in the gaps between keys" },
      { name: "caret", type: '"bar" | "block" | "underscore" | "none"', def: '"bar"', desc: "The caret's shape, or none" },
      { name: "from", type: '"top" | "bottom" | "left" | "right" | "middle"', def: '"middle"', desc: "The edge each glyph arrives from, or leaves to" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Type the text in, or take it back out" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Start on scroll, or as soon as it mounts" },
    ],
  },
  {
    slug: "shapeshift",
    name: "Shape Shift",
    description:
      "Text that can't decide what it is. Every letter flickers through a stack of very different typefaces before it lands in your own font.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Shape Shift" },
      { kind: "seg", key: "direction", label: "Direction", options: ["forward", "reverse", "middle"], value: "forward" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
      { kind: "range", key: "speed", label: "Speed", min: 0.2, max: 3, step: 0.05, value: 1, digits: 2 },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.005, value: 0.05, digits: 3 },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { Shapeshift } from "@/components/swash/shapeshift"

<Shapeshift text="Shape Shift" className="text-6xl font-semibold" />`,
    paragraphs: [
      "Each letter runs through a short stack of typefaces, one after another, faster than the eye can settle on any of them, then lands in the font of the element it sits in. Letters start at slightly different times, so the word ripples instead of blinking as a block.",
      "The stack is deliberately wide: a fat display face, a pixel face, a script, a condensed grotesque and a fraktur, so the flicker reads as a change of shape rather than a change of weight.",
      "Use direction for the order: forward starts at the first letter, reverse at the last, and middle ripples out from the centre. With mode=\"out\" the word shows first, then shifts and fades away. Tokens like {check} and {arrow} draw real Lucide icons, and emoji stay whole and keep their shape.",
      "The text is real text the whole time. With reduced motion it shows in your font, with no flicker.",
    ],
    examples: [
      {
        title: "Reverse",
        body: 'direction="reverse" starts the shift at the last letter.',
        demo: "shapeshift-reverse",
      },
      {
        title: "From the middle",
        body: 'direction="middle" ripples out from the centre, both ways.',
        demo: "shapeshift-middle",
      },
      {
        title: "With emoji",
        body: "One face at the end. Emoji stay whole and keep their shape.",
        demo: "shapeshift-emoji",
      },
      {
        title: "With icons",
        body: "One Lucide icon at the end, on the baseline, keeps its shape.",
        demo: "shapeshift-icons",
      },
      {
        title: "Leaving",
        body: 'mode="out" shows the word, then shifts it away.',
        demo: "shapeshift-out",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The words to shift. {check}, {arrow}, {zap} and {ring} draw icons" },
      { name: "as", type: "string", def: '"p"', desc: "The element to render" },
      { name: "speed", type: "number", def: "1", desc: "How fast the faces flicker" },
      { name: "stagger", type: "number", def: "0.05", desc: "Seconds between one letter and the next" },
      { name: "loop", type: "boolean", def: "true", desc: "Play again after the word lands" },
      { name: "direction", type: '"forward" | "reverse" | "middle"', def: '"forward"', desc: "Which letter starts the shift" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Shift the letters in, or shift the line away" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Start on scroll, or straight away" },
    ],
  },
  {
    slug: "heat-morph",
    name: "Heat Morph",
    isNew: true,
    description:
      "Words seen through a thermal camera. The word glows hot in a live heat field that bends the letters like hot air, while the word keeps its full size and full colour.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Heat Morph" },
      { kind: "seg", key: "direction", label: "Direction", options: ["middle", "left", "right"], value: "middle" },
      { kind: "seg", key: "mode", label: "Mode", options: ["in", "out"], value: "in" },
      { kind: "range", key: "heat", label: "Heat", min: 0, max: 1, step: 0.01, value: 0.8, digits: 2 },
      { kind: "range", key: "speed", label: "Speed", min: 0.2, max: 3, step: 0.05, value: 1, digits: 2 },
    ],
    usage: `import { HeatMorph } from "@/components/swash/heat-morph"

<HeatMorph text="Heat Morph" className="text-6xl" />`,
    paragraphs: [
      "The word is drawn in a heat palette, cool at the edges and white hot in the middle, over a live field that drifts and boils. A displacement map bends the letters the way hot air bends light, so the edges shimmer without the letters ever losing their shape. The word stays sharp, full size and full colour.",
      "Direction moves the hot side: left, right or middle, in both the palette and the glow. Mode=\"in\" heats the word up as it comes in; mode=\"out\" starts hot and cools away. The word always stays readable, even on a slow frame.",
      "Put {check}, {arrow}, {zap} or {ring} in the text to draw a real icon with a small gap on each side. Icons and emoji keep their own edge, so they never blur into the palette.",
      "The heat lives in the field, not in the letters: the glow and the fringe keep moving, but the word never grows, fades or softens. With reduced motion the word shows hot and still, with no shimmer.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "One face at the end. It keeps its own colours inside the heat palette.",
        demo: "heat-icons",
      },
      {
        title: "With icons",
        body: "One Lucide icon at the end, on the baseline, with a gap on each side.",
        demo: "heat-mark",
      },
      {
        title: "Heat from the left",
        body: 'direction="left" runs the palette and the glow from the left edge.',
        demo: "heat-left",
      },
      {
        title: "Cooling out",
        body: 'mode="out" starts hot and lets the word cool away.',
        demo: "heat-out",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The words to show. {check}, {arrow}, {zap} and {ring} draw icons" },
      { name: "heat", type: "number", def: "0.8", desc: "How hot the field runs, 0 to 1" },
      { name: "speed", type: "number", def: "1", desc: "How fast the field drifts" },
      { name: "direction", type: '"left" | "right" | "middle"', def: '"middle"', desc: "Which side of the word runs hottest" },
      { name: "mode", type: '"in" | "out"', def: '"in"', desc: "Heat the word up, or let it cool away" },
      { name: "trigger", type: '"view" | "mount"', def: '"view"', desc: "Start on scroll, or straight away" },
    ],
  },
  {
    slug: "swarm",
    name: "Swarm",
    isNew: true,
    description:
      "Thousands of small square dots fly together into words and icons, hold, then come apart and build the next shape in a wave, glowing while they travel and brushed aside by the pointer.",
    controls: [
      { kind: "text", key: "text", label: "Words", value: "Swarm, Motion" },
      { kind: "range", key: "grid", label: "Grid", min: 2, max: 8, step: 1, value: 4, suffix: "px" },
      { kind: "range", key: "reach", label: "Reach", min: 0, max: 200, step: 5, value: 70, suffix: "px" },
      { kind: "range", key: "hold", label: "Hold", min: 1000, max: 6000, step: 100, value: 3200, suffix: "ms" },
      { kind: "range", key: "sweep", label: "Sweep", min: 200, max: 2000, step: 50, value: 700, suffix: "ms" },
      { kind: "range", key: "weight", label: "Weight", min: 300, max: 900, step: 100, value: 800 },
      { kind: "bool", key: "dither", label: "Dither", value: true },
    ],
    usage: `import { Swarm } from "@/components/swash/swarm"

<Swarm shapes={["Hello", "Swarm"]} className="h-96" />`,
    paragraphs: [
      "Swarm draws each shape on a grid of small square dots, then sends every dot to its place in the next one. The delay starts at the centre and runs out both ways, so a shape gathers from the middle. Dots glow in accent while they travel and settle back to color. Near the pointer they're brushed aside and ease back.",
      "A word only changes when it has landed, so the line never jumps from one half-formed shape to the next. When the next word needs fewer dots, the extra dots fade out where they are instead of blinking away.",
      "A shape is a word, an emoji or an icon. Put {check}, {arrow}, {zap} or {ring} in the text to draw a real icon in the dots. Emoji are drawn by the browser as a whole shape.",
      "Every shape is shaded with an ordered dither, densest at its top left, so it reads as one lit object. Turn dither off to fill shapes solid.",
    ],
    examples: [
      {
        title: "Two words",
        body: "One word gathers, holds, then comes apart into the next.",
        demo: "swarm-words",
      },
    ],
    props: [
      { name: "shapes", type: "string[]", def: '["Hello", "Swarm"]', desc: "The shapes to build, in order" },
      { name: "hold", type: "number", def: "3200", desc: "How long each shape holds, in ms" },
      { name: "sweep", type: "number", def: "700", desc: "How long the wave takes to cross a shape" },
      { name: "grid", type: "number", def: "4", desc: "Dot spacing in px" },
      { name: "reach", type: "number", def: "70", desc: "How far the pointer pushes dots aside" },
      { name: "weight", type: "number", def: "800", desc: "Font weight of word shapes" },
      { name: "dither", type: "boolean", def: "true", desc: "Shade shapes with an ordered dither" },
      { name: "color", type: "string", def: "theme", desc: "Colour a dot settles to" },
      { name: "accent", type: "string", def: "theme", desc: "Colour a dot glows while it travels" },
    ],
  },
  {
    slug: "gravity-type",
    name: "Gravity",
    isNew: true,
    description:
      "Letters drop from above, tumble as they fall and settle into your word with a small bounce, then pick themselves up and fall again.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "GRAVITY" },
      { kind: "range", key: "gravity", label: "Gravity", min: 400, max: 4000, step: 100, value: 2200, suffix: "px" },
      { kind: "range", key: "bounce", label: "Bounce", min: 0, max: 0.8, step: 0.02, value: 0.42, digits: 2 },
      { kind: "range", key: "spin", label: "Spin", min: 0, max: 2, step: 0.05, value: 1, digits: 2 },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { GravityType } from "@/components/swash/gravity-type"\n\n<GravityType text="GRAVITY" className="text-7xl font-extrabold tracking-tight" />`,
    paragraphs: [
      "Every letter is its own body. It starts above the line with a random angle and spin, then gravity pulls it down. When it hits the baseline it bounces with most of its speed gone; each bounce is smaller, and as it slows the letter straightens itself and stops. Letters start in a wave, so the word builds from left to right.",
      "The real text stays in the page for screen readers. With reduced motion the letters sit still on the baseline, and a loop restarts the fall after a short hold.",
    ],
    examples: [
      { title: "Light bodies", body: "A lower gravity and a livelier bounce keep the letters in the air longer.", demo: "gravity-float" },
    ],
    props: [
      { name: "text", type: "string", def: '"GRAVITY"', desc: "The word that falls" },
      { name: "gravity", type: "number", def: "2200", desc: "Downward pull in px per second squared" },
      { name: "bounce", type: "number", def: "0.42", desc: "How much speed a letter keeps when it lands, 0 to 1" },
      { name: "spin", type: "number", def: "1", desc: "How much each letter turns while it falls" },
      { name: "loop", type: "boolean", def: "true", desc: "Drop the word again after it settles" },
      { name: "trigger", type: "string", def: '"view"', desc: 'Start on scroll into view, or "mount"' },
    ],
  },
  {
    slug: "liquid-type",
    name: "Liquid",
    isNew: true,
    description:
      "Type that melts. The word stretches, warps through a slow noise field and pours into the next word, like hot metal finding a new shape.",
    controls: [
      { kind: "text", key: "words", label: "Words", value: "Liquid, Molten, Fluid, Viscous" },
      { kind: "range", key: "speed", label: "Speed", min: 0.3, max: 2.5, step: 0.05, value: 1, digits: 2 },
      { kind: "range", key: "intensity", label: "Warp", min: 0, max: 30, step: 1, value: 14, suffix: "px" },
    ],
    usage: `import { LiquidType } from "@/components/swash/liquid-type"\n\n<LiquidType words={["Liquid", "Molten"]} className="text-7xl font-bold" />`,
    paragraphs: [
      "A noise field moves through the letters and displaces their edges, so each frame has a slightly different outline. Before a word changes, it pulls taller and narrows and the warp doubles; the old word then dissolves as the next one condenses into place.",
      "The words change on a timer and the motion is driven by one SVG filter, so there is no canvas and no dependency. The box is sized to the longest word, so nothing around it moves when a word changes. With reduced motion it shows the first word, still.",
    ],
    examples: [
      { title: "Slow pour", body: "A slower cycle and a wide warp read like syrup.", demo: "liquid-slow" },
    ],
    props: [
      { name: "words", type: "string[]", def: '["Liquid", "Molten", "Fluid", "Viscous"]', desc: "The words to melt through" },
      { name: "speed", type: "number", def: "1", desc: "How fast the words change and the noise drifts" },
      { name: "intensity", type: "number", def: "14", desc: "Displacement of the edge, in px" },
      { name: "trigger", type: "string", def: '"view"', desc: 'Start on scroll into view, or "mount"' },
    ],
  },
  {
    slug: "lens-paragraph",
    name: "Lens text",
    isNew: true,
    description:
      "A plain paragraph with a round lens that appears only while the pointer is over the text. It follows the pointer smoothly and magnifies the words under it, with a soft glass edge.",
    controls: [
      { kind: "range", key: "zoom", label: "Zoom", min: 1.1, max: 2.2, step: 0.05, value: 1.45, digits: 2 },
      { kind: "range", key: "size", label: "Size", min: 80, max: 240, step: 5, value: 150, suffix: "px" },
    ],
    usage: `import { LensParagraph } from "@/components/swash/lens-paragraph"\n\n<LensParagraph zoom={1.45}>Your paragraph goes here.</LensParagraph>`,
    paragraphs: [
      "The paragraph is drawn twice: once in place, and once inside a circular mask that is scaled up and shifted so the same words sit under the glass. Because the copy moves with the pointer, the text looks like it grows under the lens instead of sliding.",
      "The lens is invisible until the pointer is over the words, and it moves with a small easing lag, so it glides instead of snapping. When the pointer leaves, it fades out and the paragraph sits plain again. The base paragraph keeps normal contrast and stays selectable. Children can be text or inline parts such as icons, and the lens magnifies them all.",
    ],
    examples: [
      {
        title: "Small glass",
        body: "A smaller lens with more zoom, over a short line with an icon.",
        demo: "lens-small",
      },
    ],
    props: [
      { name: "children", type: "ReactNode", def: "—", desc: "The paragraph text, or text with inline parts such as icons" },
      { name: "zoom", type: "number", def: "1.45", desc: "How much the lens magnifies" },
      { name: "size", type: "number", def: "150", desc: "Lens diameter in px" },
    ],
  },
  {
    slug: "weight-wave",
    name: "Weight wave",
    isNew: true,
    description:
      "A wave of weight travels through the letters, so each one thickens and thins in turn while the word keeps its place.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Weight wave" },
      { kind: "range", key: "low", label: "Light end", min: 100, max: 500, step: 50, value: 200 },
      { kind: "range", key: "high", label: "Heavy end", min: 500, max: 900, step: 50, value: 900 },
      { kind: "range", key: "speed", label: "Speed", min: 0.2, max: 3, step: 0.05, value: 1, digits: 2 },
    ],
    usage: `import { WeightWave } from "@/components/swash/weight-wave"\n\n<WeightWave text="Weight wave" className="text-6xl" />`,
    paragraphs: [
      "The letters share one sine wave, each a little further along it than the last. As the wave passes, the weight of a letter and its opacity rise and fall together, so the eye sees a swell move across the word.",
      "It needs a variable font to look right; a static font jumps between the weights it has. The animation is skipped with reduced motion, where the heaviest weight is shown.",
    ],
    props: [
      { name: "text", type: "string", def: '"Weight wave"', desc: "The words to swell; \\n starts a new line" },
      { name: "low", type: "number", def: "200", desc: "Lightest weight in the wave" },
      { name: "high", type: "number", def: "900", desc: "Heaviest weight in the wave" },
      { name: "speed", type: "number", def: "1", desc: "How fast the wave travels" },
      { name: "wave", type: "number", def: "1.4", desc: "How tight the wave is" },
    ],
  },
  {
    slug: "goo-morph",
    name: "Goo morph",
    isNew: true,
    description:
      "Words melt into each other. A blur and a hard contrast step join the outlines, so one word pulls apart and becomes the next without a cut.",
    controls: [
      { kind: "text", key: "words", label: "Words", value: "Blend, Merge, Bloom" },
      { kind: "range", key: "goo", label: "Goo", min: 2, max: 14, step: 0.5, value: 6, suffix: "px", digits: 1 },
      { kind: "range", key: "speed", label: "Speed", min: 0.3, max: 2.5, step: 0.05, value: 1, digits: 2 },
    ],
    usage: `import { GooMorph } from "@/components/swash/goo-morph"\n\n<GooMorph words={["Blend", "Merge"]} className="text-6xl font-bold" />`,
    paragraphs: [
      "Both words share one box. The old one shrinks and fades while the new one grows out of the middle. During the change a blur and a strong contrast filter join their soft edges into one body of liquid, then the filter lifts and the resting word is completely sharp.",
      "The filter strength scales with `goo`: a larger value joins the letters more, a small one keeps them apart. With reduced motion it shows one word, still, with no filter.",
    ],
    props: [
      { name: "words", type: "string[]", def: "—", desc: "The words to morph between" },
      { name: "goo", type: "number", def: "6", desc: "Strength of the goo filter, in px" },
      { name: "speed", type: "number", def: "1", desc: "How often the word changes" },
    ],
  },
  {
    slug: "read-along",
    name: "Read along",
    isNew: true,
    description:
      "A paragraph that reads itself. The current word sits inside a selection frame with four corner handles that glides along the line, icons and emoji included, while the rest stays quiet.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Good motion is the part of a design that people feel before they ever stop to read it." },
      { kind: "range", key: "wpm", label: "Pace", min: 80, max: 500, step: 10, value: 240, suffix: "wpm" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { ReadAlong } from "@/components/swash/read-along"\n\n<ReadAlong text="Your paragraph goes here." wpm={240} />`,
    paragraphs: [
      "Each word takes its turn on a timer set by the reading pace. A thin brand frame with four corner handles glides from word to word, so the eye always knows where it is, while words already read keep a quiet full contrast and the rest stays faint.",
      "The frame is measured from the real word box, so it fits icons and emoji as well as plain text, and it eases between words instead of jumping. At the end it holds for a moment, then starts again from the first word. The whole paragraph is announced once for screen readers, and with reduced motion the last word is framed.",
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The paragraph to read, as a plain string" },
      { name: "children", type: "ReactNode", def: "—", desc: "The paragraph with icons or emoji; each icon counts as one word" },
      { name: "wpm", type: "number", def: "240", desc: "Reading pace in words per minute" },
      { name: "loop", type: "boolean", def: "true", desc: "Start again at the end" },
    ],
  },
  {
    slug: "echo-text",
    name: "Echo text",
    isNew: true,
    description:
      "Ghosted copies trail behind the text and settle into a single word, with pointer follow, auto drift, scroll push and a click burst.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Motion Echo" },
      { kind: "range", key: "echoes", label: "Echoes", min: 0, max: 24, step: 1, value: 12 },
      { kind: "range", key: "offset", label: "Offset", min: 0, max: 120, step: 1, value: 36, suffix: "px" },
      { kind: "seg", key: "direction", label: "Direction", options: ["right", "left", "up", "down", "diagonal"], value: "right" },
      { kind: "range", key: "fade", label: "Fade", min: 0.1, max: 0.95, step: 0.01, value: 0.72, digits: 2 },
      { kind: "range", key: "blur", label: "Blur", min: 0, max: 16, step: 0.5, value: 3, digits: 1, suffix: "px" },
      { kind: "seg", key: "mode", label: "Mode", options: ["entrance", "pointer", "both"], value: "both" },
      { kind: "seg", key: "trail", label: "Trail", options: ["pointer", "auto", "scroll"], value: "pointer" },
      { kind: "bool", key: "clickBurst", label: "Click burst", value: true },
    ],
    usage: `import { EchoText } from "@/components/swash/echo-text"\n\n<EchoText text="Motion Echo" echoes={12} direction="right" />`,
    paragraphs: [
      "One copy of the text sits in the page. Behind it are up to 24 more copies, each a little further away, a little fainter and a little softer. On mount they slide in from direction and settle behind the front copy, so the word looks like it arrives with a tail.",
      "mode picks what moves them: entrance only, pointer only, or both. With trail=\"pointer\" the copies lean toward the pointer and ease back when it leaves; \"auto\" lets them drift on their own; \"scroll\" pushes them against the scroll direction.",
      "echoStyle=\"outline\" draws hollow copies, echoColors takes a list of colours to ramp through, and echoScale grows each copy with depth. A click sends a short burst of copies outward. With reduced motion only the front copy shows.",
    ],
    examples: [
      {
        title: "Outline echoes",
        body: "Hollow copies with a violet tint and a wider offset.",
        demo: "echo-outline",
      },
      {
        title: "Auto drift",
        body: "The copies drift on their own, with no pointer needed.",
        demo: "echo-drift",
      },
      {
        title: "Emoji echo",
        body: "Emoji sit between the words and every copy keeps them whole.",
        demo: "echo-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Motion Echo"', desc: "The words to echo" },
      { name: "echoes", type: "number", def: "12", desc: "How many copies trail behind, 0 to 24" },
      { name: "offset", type: "number", def: "36", desc: "How far the copies sit from the front" },
      { name: "direction", type: "string", def: '"right"', desc: "right, left, up, down or diagonal" },
      { name: "lag", type: "number", def: "0.24", desc: "How slowly each copy follows the one before" },
      { name: "fade", type: "number", def: "0.72", desc: "How fast the copies fade with depth" },
      { name: "blur", type: "number", def: "3", desc: "Blur on the furthest copy, in px" },
      { name: "tint", type: "string", def: '"#7dd3fc"', desc: "Colour mixed into the copies" },
      { name: "echoColors", type: "string[]", def: "—", desc: "A colour ramp for the copies" },
      { name: "echoStyle", type: '"solid" | "outline"', def: '"solid"', desc: "Filled or hollow copies" },
      { name: "echoScale", type: "number", def: "1", desc: "Scale of the furthest copy" },
      { name: "mode", type: "string", def: '"both"', desc: "entrance, pointer or both" },
      { name: "trail", type: "string", def: '"pointer"', desc: "pointer, auto or scroll" },
      { name: "clickBurst", type: "boolean", def: "true", desc: "A click sends copies outward" },
      { name: "cursorRadius", type: "number", def: "320", desc: "How near the pointer must be to engage" },
      { name: "duration", type: "number", def: "900", desc: "Entrance time in ms" },
      { name: "ease", type: "string", def: '"ease-out"', desc: "linear, ease-out, ease-in-out or snappy" },
      { name: "fontSize", type: "string | number", def: "clamp(3rem, 9vw, 7rem)", desc: "Type size" },
      { name: "fontWeight", type: "number", def: "800", desc: "Type weight" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Front copy colour" },
    ],
  },
  {
    slug: "fold-text",
    name: "Fold text",
    isNew: true,
    description:
      "Lines unfold into place like creased paper opening flat, with paper, blinds and flip styles, four hinges and a hover refold.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Design unfolds" },
      { kind: "seg", key: "splitBy", label: "Split by", options: ["char", "word", "line"], value: "char" },
      { kind: "seg", key: "hinge", label: "Hinge", options: ["top", "bottom", "left", "right"], value: "top" },
      { kind: "seg", key: "foldStyle", label: "Style", options: ["paper", "blinds", "flip"], value: "paper" },
      { kind: "range", key: "duration", label: "Duration", min: 0.2, max: 2, step: 0.05, value: 0.65, digits: 2, suffix: "s" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.005, value: 0.045, digits: 3 },
      { kind: "range", key: "foldAngle", label: "Angle", min: 0, max: 180, step: 1, value: 92, suffix: "°" },
      { kind: "seg", key: "trigger", label: "Trigger", options: ["mount", "scroll", "hover", "loop"], value: "mount" },
      { kind: "bool", key: "hoverRefold", label: "Hover refold", value: false },
    ],
    usage: `import { FoldText } from "@/components/swash/fold-text"\n\n<FoldText text="Design unfolds" foldStyle="paper" hinge="top" />`,
    paragraphs: [
      "Each character, word or line is a panel that starts folded back on a hinge and turns flat. The hinge is the top, bottom, left or right edge, and foldAngle is how far back it starts. A dark crease fades as the panel opens, so the fold reads as paper rather than a plain rotate.",
      "foldStyle=\"paper\" turns one panel. \"blinds\" splits each piece into two slats that open one after the other, like a venetian blind. \"flip\" turns the whole piece 180 degrees and lifts it toward you.",
      "trigger=\"mount\" plays at once, \"scroll\" waits until it is in view, \"hover\" stays folded until the pointer arrives, and \"loop\" folds and unfolds again. hoverRefold tilts the pieces near the pointer, up to refoldAngle within refoldRadius.",
    ],
    examples: [
      {
        title: "Blinds",
        body: "Two slats per letter, opening one after the other.",
        demo: "fold-blinds",
      },
      {
        title: "Hover refold",
        body: "The word stays flat until the pointer comes near, then the letters tip.",
        demo: "fold-hover",
      },
      {
        title: "Emoji fold",
        body: "Emoji fold as one piece, never split in half.",
        demo: "fold-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Design unfolds"', desc: "The words to unfold" },
      { name: "splitBy", type: '"char" | "word" | "line"', def: '"char"', desc: "What unfolds: each letter, word or line" },
      { name: "hinge", type: "string", def: '"top"', desc: "top, bottom, left or right" },
      { name: "foldStyle", type: "string", def: '"paper"', desc: "paper, blinds or flip" },
      { name: "duration", type: "number", def: "0.65", desc: "Seconds each piece takes" },
      { name: "stagger", type: "number", def: "0.045", desc: "Seconds between pieces" },
      { name: "staggerFrom", type: "string", def: '"start"', desc: "start, center or end" },
      { name: "foldAngle", type: "number", def: "92", desc: "Starting fold in degrees" },
      { name: "ease", type: "string", def: '"power3.out"', desc: "Easing name" },
      { name: "perspective", type: "number", def: "700", desc: "Depth of the 3D view, in px" },
      { name: "creaseShading", type: "number", def: "0.55", desc: "Strength of the shadow in the fold" },
      { name: "trigger", type: "string", def: '"mount"', desc: "mount, scroll, hover or loop" },
      { name: "loopDelay", type: "number", def: "1.4", desc: "Seconds to hold before folding again" },
      { name: "hoverRefold", type: "boolean", def: "false", desc: "Pieces tip near the pointer" },
      { name: "refoldRadius", type: "number", def: "140", desc: "How near the pointer must be" },
      { name: "refoldAngle", type: "number", def: "45", desc: "How far a piece tips on hover" },
      { name: "fontSize", type: "number | string", def: "80", desc: "Type size" },
      { name: "fontWeight", type: "number", def: "800", desc: "Type weight" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Text colour" },
    ],
  },
  {
    slug: "stroke-text",
    name: "Stroke text",
    isNew: true,
    description:
      "Outlined letterforms draw themselves on, then flood with fill, with dashed and dotted outlines, a wipe direction and a hover redraw.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Draw Attention" },
      { kind: "seg", key: "fillMode", label: "Fill", options: ["wipe", "fade", "none"], value: "wipe" },
      { kind: "seg", key: "wipeFrom", label: "Wipe from", options: ["left", "right", "top", "bottom"], value: "left" },
      { kind: "seg", key: "strokeStyle", label: "Stroke", options: ["solid", "dashed", "dotted"], value: "solid" },
      { kind: "range", key: "drawDuration", label: "Draw", min: 0.3, max: 4, step: 0.1, value: 1.6, digits: 1, suffix: "s" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.2, step: 0.005, value: 0.05, digits: 3 },
      { kind: "seg", key: "trigger", label: "Trigger", options: ["mount", "scroll", "hover", "loop"], value: "mount" },
      { kind: "bool", key: "marching", label: "Marching", value: false },
      { kind: "bool", key: "shadow", label: "Shadow", value: false },
    ],
    usage: `import { StrokeText } from "@/components/swash/stroke-text"\n\n<StrokeText text="Draw Attention" strokeColor="#A78BFA" fillMode="wipe" />`,
    paragraphs: [
      "The word is real SVG text, drawn twice: once as an outline and once as a fill. Each letter's outline is one long dash that starts fully offset, so the contour draws itself from its first point to its last. Letters start one after another, and reverse draws from the end.",
      "When the outline is done, the fill arrives. fillMode=\"wipe\" sweeps a clip across the letters from the side set by wipeFrom, \"fade\" raises the fill in place, and \"none\" keeps the outline only. strokeStyle adds a dashed or dotted outline, and marching keeps that pattern moving.",
      "trigger=\"hover\" waits for the pointer, \"scroll\" waits for the view, and \"loop\" draws and clears again. hoverRedraw redraws the outline when the pointer comes back. shadow drops a soft copy of the fill behind the letters.",
    ],
    examples: [
      {
        title: "Dotted outline",
        body: "A dotted contour with no fill, so the drawing stays visible.",
        demo: "stroke-dotted",
      },
      {
        title: "Hover redraw",
        body: "The outline draws on hover, then redraws each time the pointer returns.",
        demo: "stroke-hover",
      },
      {
        title: "Emoji outline",
        body: "Emoji and joined emoji draw like letters, each as one shape.",
        demo: "stroke-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Draw Attention"', desc: "The words to draw" },
      { name: "strokeColor", type: "string", def: '"#A78BFA"', desc: "Colour of the outline" },
      { name: "fillColor", type: "string", def: '"currentColor"', desc: "Colour of the fill" },
      { name: "strokeWidth", type: "number", def: "1.4", desc: "Outline width" },
      { name: "drawDuration", type: "number", def: "1.6", desc: "Seconds the outline takes" },
      { name: "fillDelay", type: "number", def: "0.2", desc: "Seconds to wait before the fill" },
      { name: "stagger", type: "number", def: "0.05", desc: "Seconds between letters" },
      { name: "ease", type: "string", def: '"power2.out"', desc: "Easing name" },
      { name: "trigger", type: "string", def: '"mount"', desc: "mount, scroll, hover or loop" },
      { name: "fillMode", type: "string", def: '"wipe"', desc: "wipe, fade or none" },
      { name: "wipeFrom", type: "string", def: '"left"', desc: "left, right, top or bottom" },
      { name: "fontSize", type: "number", def: "128", desc: "Type size in px" },
      { name: "fontWeight", type: "number", def: "800", desc: "Type weight" },
      { name: "fontFamily", type: "string", def: '"inherit"', desc: "Type family" },
      { name: "letterSpacing", type: "number", def: "-4", desc: "Letter spacing in px" },
      { name: "reverse", type: "boolean", def: "false", desc: "Draw from the last letter" },
      { name: "strokeStyle", type: "string", def: '"solid"', desc: "solid, dashed or dotted" },
      { name: "dashLength", type: "number", def: "10", desc: "Length of a dash or dot gap" },
      { name: "marching", type: "boolean", def: "false", desc: "Keep the dash pattern moving" },
      { name: "hoverRedraw", type: "boolean", def: "false", desc: "Redraw the outline on hover" },
      { name: "shadow", type: "boolean", def: "false", desc: "Drop a shadow from the fill" },
      { name: "shadowColor", type: "string", def: "—", desc: "Shadow colour" },
    ],
  },
  {
    slug: "warp-text",
    name: "Warp text",
    isNew: true,
    description:
      "A live warp that bends and refracts the text around the pointer, with bulge, pinch and swirl lenses, colour fringing and click ripples.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Bend the moment" },
      { kind: "range", key: "warpStrength", label: "Warp", min: 0, max: 0.3, step: 0.005, value: 0.08, digits: 3 },
      { kind: "range", key: "warpScale", label: "Scale", min: 0.5, max: 4, step: 0.05, value: 1.7, digits: 2 },
      { kind: "range", key: "speed", label: "Speed", min: 0, max: 2, step: 0.05, value: 0.55, digits: 2 },
      { kind: "range", key: "pointerStrength", label: "Pointer", min: 0, max: 1, step: 0.01, value: 0.38, digits: 2 },
      { kind: "range", key: "chromatic", label: "Chromatic", min: 0, max: 1, step: 0.01, value: 0, digits: 2 },
      { kind: "seg", key: "lens", label: "Lens", options: ["bulge", "pinch", "swirl"], value: "bulge" },
      { kind: "bool", key: "ripple", label: "Ripple", value: true },
      { kind: "bool", key: "clickRipple", label: "Click ripple", value: true },
      { kind: "bool", key: "intro", label: "Intro", value: true },
    ],
    usage: `import { WarpText } from "@/components/swash/warp-text"\n\n<WarpText text="Bend the moment" warpStrength={0.08} lens="bulge" />`,
    paragraphs: [
      "The word is drawn once into an offscreen canvas. Every frame, each pixel of the visible canvas reads its colour from a slightly different place in that drawing, so the letters bend without ever being redrawn. Two layers of smooth noise move in opposite directions, which gives the slow liquid drift.",
      "Near the pointer a round lens bends the space around it. lens=\"bulge\" magnifies the middle, \"pinch\" pulls it in, and \"swirl\" turns it. pointerStrength sets how strong the lens is and pointerInfluence how far it reaches. A click sends a ring through the letters when clickRipple is on.",
      "chromatic splits the red and blue channels for a glass edge, refraction softens the bend, and ripple adds a slow wave. intro fades the word in over 1.6 seconds. With reduced motion the word is drawn once, flat and still.",
    ],
    examples: [
      {
        title: "Pinch lens",
        body: "The pointer pulls the letters inward instead of out.",
        demo: "warp-pinch",
      },
      {
        title: "Chromatic glass",
        body: "Red and blue split at the edges, with a wider warp.",
        demo: "warp-chromatic",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Bend the moment"', desc: "The words to warp" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Text colour" },
      { name: "warpStrength", type: "number", def: "0.08", desc: "How far the noise bends the letters" },
      { name: "warpScale", type: "number", def: "1.7", desc: "Size of the noise field" },
      { name: "speed", type: "number", def: "0.55", desc: "How fast the field drifts" },
      { name: "pointerInfluence", type: "number", def: "0.42", desc: "How far the lens reaches" },
      { name: "pointerStrength", type: "number", def: "0.38", desc: "How strong the lens is" },
      { name: "refraction", type: "number", def: "0.018", desc: "Softness of the bend" },
      { name: "chromatic", type: "number", def: "0", desc: "Colour fringing at the edges" },
      { name: "ripple", type: "boolean", def: "true", desc: "A slow wave through the letters" },
      { name: "clickRipple", type: "boolean", def: "true", desc: "A ring on click" },
      { name: "idleDrift", type: "number", def: "0.2", desc: "How much the lens drifts with no pointer" },
      { name: "lens", type: "string", def: '"bulge"', desc: "bulge, pinch or swirl" },
      { name: "intro", type: "boolean", def: "true", desc: "Fade the word in" },
      { name: "fontSize", type: "string | number", def: "clamp(3rem, 10vw, 9rem)", desc: "Type size" },
      { name: "fontWeight", type: "number", def: "800", desc: "Type weight" },
      { name: "fontFamily", type: "string", def: '"inherit"', desc: "Type family" },
      { name: "letterSpacing", type: "string | number", def: '"-0.06em"', desc: "Letter spacing" },
      { name: "lineHeight", type: "number", def: "0.9", desc: "Line height" },
    ],
  },
  {
    slug: "particle-text",
    name: "Particle text",
    isNew: true,
    description:
      "Text assembles from drifting particles that scatter and reform on demand, with pointer repel, click bursts and a colour that follows motion.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Particle Text" },
      { kind: "range", key: "density", label: "Density", min: 2, max: 10, step: 1, value: 4, suffix: "px" },
      { kind: "range", key: "particleSize", label: "Size", min: 1, max: 6, step: 0.5, value: 2, digits: 1 },
      { kind: "seg", key: "shape", label: "Shape", options: ["circle", "square", "line"], value: "circle" },
      { kind: "seg", key: "intro", label: "Intro", options: ["gather", "scatter", "scan", "none"], value: "gather" },
      { kind: "seg", key: "highlightMode", label: "Highlight", options: ["motion", "tone"], value: "motion" },
      { kind: "range", key: "pointerRepel", label: "Repel", min: 0, max: 120, step: 5, value: 40, suffix: "px" },
      { kind: "bool", key: "clickBurst", label: "Click burst", value: true },
      { kind: "bool", key: "glow", label: "Glow", value: true },
    ],
    usage: `import { ParticleText } from "@/components/swash/particle-text"\n\n<ParticleText text="Particle Text" density={4} shape="circle" />`,
    paragraphs: [
      "The word is drawn into an offscreen canvas and sampled on a grid. Every point where the letters are solid becomes a particle with a target position. density sets the grid step, so a smaller number gives more particles and a finer word.",
      "intro decides how they arrive: gather flies them in from a wide ring, scatter starts them around their targets, scan sweeps them in from the left, and none starts them in place. gatherDuration and stagger set the timing.",
      "Each particle springs toward its target and drifts a little on its own. Near the pointer they are pushed aside within repelRadius, and a click sends a burst outward. highlightMode=\"motion\" colours fast particles in highlightColor; \"tone\" colours them across the word. shape picks circles, squares or short lines that turn with their speed.",
    ],
    examples: [
      {
        title: "Square dust",
        body: "Square particles with a finer grid and a tone highlight.",
        demo: "particle-square",
      },
      {
        title: "Scan in",
        body: "The word is built from left to right as the particles sweep in.",
        demo: "particle-scan",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Particle Text"', desc: "The words to build" },
      { name: "particleSize", type: "number", def: "2", desc: "Size of one particle" },
      { name: "density", type: "number", def: "4", desc: "Grid step in px; smaller is denser" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Base particle colour" },
      { name: "highlightColor", type: "string", def: '"#ff5a36"', desc: "Colour of fast or highlighted particles" },
      { name: "highlightMode", type: "string", def: '"motion"', desc: "motion or tone" },
      { name: "shape", type: "string", def: '"circle"', desc: "circle, square or line" },
      { name: "intro", type: "string", def: '"gather"', desc: "gather, scatter, scan or none" },
      { name: "scatter", type: "number", def: "180", desc: "Spread of the scatter intro" },
      { name: "gatherDuration", type: "number", def: "1600", desc: "Time to reach the word, in ms" },
      { name: "stagger", type: "number", def: "420", desc: "Spread of the start times, in ms" },
      { name: "clickBurst", type: "boolean", def: "true", desc: "A click pushes particles away" },
      { name: "burstStrength", type: "number", def: "1", desc: "Strength of the click burst" },
      { name: "pointerRepel", type: "number", def: "40", desc: "How far the pointer pushes particles" },
      { name: "repelRadius", type: "number", def: "120", desc: "How near the pointer must be" },
      { name: "idleDrift", type: "number", def: "0.7", desc: "How much particles drift at rest" },
      { name: "trigger", type: "string", def: '"mount"', desc: "mount or view" },
      { name: "fontSize", type: "string | number", def: "clamp(3rem, 12vw, 8rem)", desc: "Type size" },
      { name: "fontWeight", type: "number", def: "800", desc: "Type weight" },
      { name: "fontFamily", type: "string", def: '"inherit"', desc: "Type family" },
      { name: "glow", type: "boolean", def: "true", desc: "Soft glow on the particles" },
    ],
  },
  {
    slug: "tech-text",
    name: "Tech text",
    isNew: true,
    description:
      "A wordmark whose letters turn into dashed vector paths under the cursor, with draggable glyphs, coordinate labels and metric guides.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Tech Text" },
      { kind: "range", key: "reach", label: "Reach", min: 40, max: 400, step: 5, value: 200, suffix: "px" },
      { kind: "range", key: "softness", label: "Softness", min: 0, max: 1, step: 0.05, value: 0.7, digits: 2 },
      { kind: "range", key: "dashLength", label: "Dash", min: 1, max: 20, step: 1, value: 4 },
      { kind: "range", key: "dashGap", label: "Gap", min: 1, max: 12, step: 1, value: 2 },
      { kind: "seg", key: "lineStyle", label: "Line", options: ["solid", "dashed", "dotted"], value: "dashed" },
      { kind: "range", key: "strokeWidth", label: "Stroke", min: 0.5, max: 4, step: 0.1, value: 1.5, digits: 1 },
      { kind: "bool", key: "draggable", label: "Draggable", value: true },
      { kind: "bool", key: "labels", label: "Labels", value: true },
      { kind: "bool", key: "guides", label: "Guides", value: false },
      { kind: "bool", key: "sweep", label: "Sweep", value: true },
      { kind: "seg", key: "intro", label: "Intro", options: ["none", "fade", "draw", "stagger"], value: "none" },
    ],
    usage: `import { TechText } from "@/components/swash/tech-text"\n\n<TechText text="Tech Text" reach={200} lineStyle="dashed" />`,
    paragraphs: [
      "Each letter is drawn twice into its own small canvas: once solid, once as a dashed outline with the inside punched out. Near the pointer, the dashed version fades in and the solid one fades out, so the letter looks like a vector path being inspected. reach sets how near the pointer must be, and softness how gradual the change is.",
      "Letters can be dragged. Pick one up and it follows the pointer; let go and it springs back with bounce. A click kicks the letters near it. A bright band sweeps across the word at speed, and labels show the live x and y offset of the letter under the pointer.",
      "guides draws the cap height, x-height, baseline and descender lines with their names. specks adds small drifting dots, and selection draws a dashed box around the letter under the pointer. intro can fade, draw or stagger the letters in.",
    ],
    examples: [
      {
        title: "Guides",
        body: "Metric lines with their names, and a wider reach.",
        demo: "tech-guides",
      },
      {
        title: "Dotted",
        body: "A dotted outline with a thicker stroke and no sweep.",
        demo: "tech-dotted",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Tech Text"', desc: "The wordmark" },
      { name: "fontFamily", type: "string", def: "inherit", desc: "Type family" },
      { name: "fontWeight", type: "number", def: "600", desc: "Type weight" },
      { name: "fontSize", type: "number", def: "150", desc: "Type size before fitting" },
      { name: "letterSpacing", type: "number", def: "-0.05", desc: "Letter spacing in em" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Letter colour" },
      { name: "accentColor", type: "string", def: '"currentColor"', desc: "Colour of labels, guides and sweep" },
      { name: "align", type: "string", def: '"center"', desc: "left, center or right" },
      { name: "reach", type: "number", def: "200", desc: "How near the pointer reveals the outline" },
      { name: "softness", type: "number", def: "0.7", desc: "How gradual the reveal is" },
      { name: "dashLength", type: "number", def: "4", desc: "Length of a dash" },
      { name: "dashGap", type: "number", def: "2", desc: "Gap between dashes" },
      { name: "strokeWidth", type: "number", def: "1.5", desc: "Outline width" },
      { name: "lineStyle", type: "string", def: '"dashed"', desc: "solid, dashed or dotted" },
      { name: "reveal", type: "string", def: '"letter"', desc: "letter, word or line" },
      { name: "specks", type: "number", def: "15", desc: "Small drifting dots" },
      { name: "selection", type: "boolean", def: "true", desc: "Box around the letter under the pointer" },
      { name: "labels", type: "boolean", def: "true", desc: "Show x and y offsets" },
      { name: "draggable", type: "boolean", def: "true", desc: "Drag letters and let them spring back" },
      { name: "bounce", type: "number", def: "0.4", desc: "How much a letter bounces on release" },
      { name: "sweep", type: "boolean", def: "true", desc: "A bright band across the word" },
      { name: "speed", type: "number", def: "1", desc: "Speed of the sweep" },
      { name: "clickKick", type: "boolean", def: "true", desc: "A click pushes letters away" },
      { name: "intro", type: "string", def: '"none"', desc: "none, fade, draw or stagger" },
      { name: "introDuration", type: "number", def: "2", desc: "Seconds the intro takes" },
      { name: "guides", type: "boolean", def: "false", desc: "Draw the metric lines" },
    ],
  },
  {
    slug: "kinetic-build",
    name: "Kinetic build",
    isNew: true,
    description:
      "A keynote-style build. Each new word enters from the side with a soft blur and pushes the line sideways, so the phrase locks centered.",
    controls: [
      { kind: "text", key: "phrases", label: "Phrases", value: "Ship it, Make it, Make it yours" },
      { kind: "seg", key: "direction", label: "From", options: ["right", "left"], value: "right" },
      { kind: "range", key: "interval", label: "Hold", min: 1200, max: 6000, step: 100, value: 2500, suffix: "ms" },
      { kind: "range", key: "speed", label: "Speed", min: 0.3, max: 2.5, step: 0.05, value: 1, digits: 2 },
    ],
    usage: `import { KineticBuild } from "@/components/swash/kinetic-build"\n\n<KineticBuild phrases={["Make it simple", "Make it yours"]} />`,
    paragraphs: [
      "The phrase is split into words. The first word lands centered over 340ms. Each next word then enters from 88px to the side, blurred 3.5px and a touch small, and lands in 430ms while the words before it slide over by half its width, so the line stays centered the whole way. Words only move sideways; nothing moves up or down. When the phrase is complete it rests for the hold, then the whole line lifts 6px, blurs and fades in 260ms.",
      "Set direction to \"right\" or \"left\" to choose the side the words come in from. Emoji count as words, so they enter with the same push and blur. Pass a phrase as an array to put icons between the words; each item enters and pushes the line the same way. With reduced motion the full phrase shows at once and swaps after the hold. The current phrase is announced with aria-live.",
    ],
    examples: [
      {
        title: "With icons",
        body: "Each phrase is an array, so icons sit between the words and enter with the same blur and push.",
        demo: "kinetic-icons",
      },
    ],
    props: [
      { name: "phrases", type: "(string | ReactNode[])[]", def: '["Make it simple", "Make it useful", "Make it yours"]', desc: "The phrases to build; an array can mix words and icons" },
      { name: "direction", type: '"right" | "left"', def: '"right"', desc: "The side each new word comes in from" },
      { name: "interval", type: "number", def: "2500", desc: "How long a complete phrase rests, in ms" },
      { name: "speed", type: "number", def: "1", desc: "Multiplier for the build and hold times" },
    ],
  },
  {
    slug: "text-reveal",
    name: "Text reveal",
    isNew: true,
    description:
      "Scroll-linked text. Words start as a faint ghost and turn solid one by one as the section passes the viewport, so the sentence brightens as you read.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Good words stay with you long after the scroll moves on" },
    ],
    usage: `import { TextReveal } from "@/components/swash/text-reveal"\n\n<TextReveal text="Your sentence goes here." />`,
    paragraphs: [
      "A tall section holds a sticky block. As the section moves through the viewport, each word gets its own slice of that progress and its opacity goes from 0 to 1, on top of a ghost copy at low opacity so the whole sentence is always readable.",
      "Set scroller when the page cannot scroll, like a card: the component scrolls inside itself and keeps the same reveal. Emoji act as words and brighten in order.",
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The sentence to reveal" },
      { name: "scroller", type: "boolean", def: "false", desc: "Scroll inside the component instead of the page" },
    ],
  },
  {
    slug: "text-morph",
    name: "Text morph",
    isNew: true,
    description:
      "One word becomes the next as a body of type. The old word lifts out of focus while the new one rises into place, with no cut and no jump.",
    controls: [
      { kind: "text", key: "words", label: "Words", value: "IMAGINE, REFINE, RELEASE" },
      { kind: "range", key: "interval", label: "Hold", min: 800, max: 5000, step: 100, value: 2600, suffix: "ms" },
      { kind: "range", key: "morphDuration", label: "Morph", min: 300, max: 1400, step: 20, value: 680, suffix: "ms" },
    ],
    usage: `import { TextMorph } from "@/components/swash/text-morph"\n\n<TextMorph words={["IMAGINE", "REFINE", "RELEASE"]} />`,
    paragraphs: [
      "All words share one grid cell, so the block keeps the size of the widest word and never jumps. The resting word fades out with a blur and a small lift while the next one comes up from a blur, both on the same curve.",
      "The change is a crossfade of type, not a wipe, so the words read as one shape changing. Emoji morph the same way. With reduced motion the first word stays still.",
    ],
    props: [
      { name: "words", type: "string[]", def: '["IMAGINE", "REFINE", "RELEASE"]', desc: "The words to morph between" },
      { name: "interval", type: "number", def: "2600", desc: "Time each word rests, in ms" },
      { name: "morphDuration", type: "number", def: "680", desc: "Length of the morph, in ms" },
    ],
  },
  {
    slug: "signature",
    name: "Signature",
    isNew: true,
    description:
      "A signature that writes itself. Each letter draws on in a script face, one after the other, like a pen moving across the page.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "swash" },
      { kind: "range", key: "fontSize", label: "Size", min: 32, max: 128, step: 4, value: 72, suffix: "px" },
      { kind: "range", key: "duration", label: "Draw", min: 0.4, max: 4, step: 0.1, value: 1.5, digits: 1, suffix: "s" },
    ],
    usage: `import { Signature } from "@/components/swash/signature"\n\n<Signature text="swash" fontSize={72} />`,
    paragraphs: [
      "The text is drawn as an SVG stroke in a script face, so it looks like ink. Each character is its own dash that starts fully hidden and draws on, with the next character starting 0.2 seconds later.",
      "The viewBox is measured from the real glyphs, so any short phrase fits, and emoji sit in the same line. With reduced motion the full signature shows at once.",
    ],
    props: [
      { name: "text", type: "string", def: '"swash"', desc: "The words to sign" },
      { name: "fontSize", type: "number", def: "72", desc: "Type size in px" },
      { name: "duration", type: "number", def: "1.5", desc: "Seconds each character takes to draw" },
      { name: "delay", type: "number", def: "0", desc: "Seconds before the pen starts" },
      { name: "color", type: "string", def: '"currentColor"', desc: "Ink colour" },
    ],
  },
  {
    slug: "annotated-text",
    name: "Annotated text",
    isNew: true,
    description:
      "Inline words marked by hand. A wavy line, a circle, a box, a highlight or a cross-out draws itself around the text when it enters view.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Marked by hand" },
      { kind: "seg", key: "variant", label: "Mark", options: ["wavy", "underline", "doubleUnderline", "dottedUnderline", "line", "arrow", "highlight", "circle", "box", "bracket", "strikethrough", "crossOut"], value: "wavy" },
      { kind: "range", key: "duration", label: "Draw", min: 0.2, max: 2, step: 0.05, value: 0.65, digits: 2, suffix: "s" },
    ],
    usage: `import { AnnotatedText } from "@/components/swash/annotated-text"\n\n<AnnotatedText variant="circle">marked by hand</AnnotatedText>`,
    paragraphs: [
      "The mark is an SVG path measured from the real text box, so it hugs words, emoji and icons alike. Each path is drawn with a dash that moves from hidden to full, which reads as a pen stroke.",
      "Variants cover wavy, underline, double underline, dotted underline, line, arrow, highlight, circle, box, bracket, strikethrough and cross out. The stroke is slightly irregular, so it looks drawn, not printed. With reduced motion the mark is already complete.",
    ],
    props: [
      { name: "children", type: "ReactNode", def: "—", desc: "The words to mark; emoji and icons work" },
      { name: "variant", type: "string", def: '"wavy"', desc: "Which hand-drawn mark to draw" },
      { name: "color", type: "string", def: "—", desc: "Stroke colour; defaults per variant" },
      { name: "duration", type: "number", def: "0.65", desc: "Seconds the stroke takes" },
      { name: "delay", type: "number", def: "0", desc: "Seconds before drawing" },
    ],
  },
  {
    slug: "stagger-from-edges",
    name: "Stagger from edges",
    isNew: true,
    description:
      "Letters start at both ends and gather toward the middle. Each letter comes out of a small blur, so the word closes like a shutter.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Made in the middle" },
      { kind: "seg", key: "from", label: "From", options: ["edges", "center", "left", "right", "top", "bottom"], value: "edges" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 80, step: 1, value: 22, suffix: "ms" },
      { kind: "range", key: "delay", label: "Delay", min: 0, max: 2000, step: 50, value: 0, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { StaggerFromEdges } from "@/components/swash/stagger-from-edges"\n\n<StaggerFromEdges text="Made in the middle" className="text-4xl font-semibold" />`,
    paragraphs: [
      "The delay of each letter is its distance from the nearest edge, not its place in the line. So both ends land first and the middle closes last. Each letter takes 620ms on an ease-out, comes in from 12px low and starts at a 3px blur.",
      "Set from to dismiss a few more ways: center and edges only change the order, while left, right, top and bottom also move the entry to that side. Emoji count as one letter, even joined ones like a family.",
      "Loop replays the build after the last letter so the page always has motion. With reduced motion the whole line shows at once.",
    ],
    examples: [
      {
        title: "With icons and emoji",
        body: "Emoji stay whole and take their turn with the letters.",
        demo: "stagger-edges-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Stagger from edges"', desc: "The words to reveal" },
      { name: "from", type: '"edges" | "center" | "left" | "right" | "top" | "bottom"', def: '"edges"', desc: "Order of the steps, and the side the letters come from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first letter, in ms" },
      { name: "stagger", type: "number", def: "22", desc: "Gap between two letters, in ms" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "stagger-from-center",
    name: "Stagger from center",
    isNew: true,
    description:
      "The middle of the word lands first and the rest opens outward. A reveal that reads the core of a heading before its ends.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Start in the middle" },
      { kind: "seg", key: "from", label: "From", options: ["center", "edges", "left", "right", "top", "bottom"], value: "center" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 80, step: 1, value: 22, suffix: "ms" },
      { kind: "range", key: "delay", label: "Delay", min: 0, max: 2000, step: 50, value: 0, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { StaggerFromCenter } from "@/components/swash/stagger-from-center"\n\n<StaggerFromCenter text="Start in the middle" className="text-4xl font-semibold" />`,
    paragraphs: [
      "The step of each letter is its distance from the center of the line, so the middle letter starts first and each side opens outward at the same speed. Letters come in from 12px low with a 3px blur and settle in 620ms.",
      "Set from to edges for the reverse order, or to left, right, top or bottom to sweep in from that side. Emoji count as one letter. Loop replays the build, and reduced motion shows the full line.",
    ],
    examples: [
      {
        title: "With icons and emoji",
        body: "Joined emoji and symbols open from the middle like any letter.",
        demo: "stagger-center-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Stagger from center"', desc: "The words to reveal" },
      { name: "from", type: '"center" | "edges" | "left" | "right" | "top" | "bottom"', def: '"center"', desc: "Order of the steps, and the side the letters come from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first letter, in ms" },
      { name: "stagger", type: "number", def: "22", desc: "Gap between two letters, in ms" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "shared-axis-z",
    name: "Shared axis Z",
    isNew: true,
    description:
      "One phrase leaves toward you while the next grows into place. A depth swap, like a slide in a presentation.",
    controls: [
      { kind: "text", key: "phrases", label: "Phrases", value: "Make it simple, Make it useful, Make it yours" },
      { kind: "seg", key: "motion", label: "Motion", options: ["in", "out"], value: "in" },
      { kind: "range", key: "interval", label: "Hold", min: 800, max: 6000, step: 100, value: 2500, suffix: "ms" },
    ],
    usage: `import { SharedAxisZ } from "@/components/swash/shared-axis-z"\n\n<SharedAxisZ phrases={["Make it simple", "Make it yours"]} />`,
    paragraphs: [
      "Each phrase rests for the hold, then leaves in 360ms: it grows to 1.06, gets a 1px blur and fades. The next phrase starts at 0.9 and a 2px blur, and grows to full size in 520ms on a sharp ease, so the swap reads as a move along depth rather than a cut.",
      "Set motion to out to make the depth go the other way: the new phrase starts larger and the old one shrinks as it leaves. A phrase can be an array to hold icons between words. With reduced motion the phrases cut over with no move.",
    ],
    examples: [
      {
        title: "With icons",
        body: "Each phrase is an array, so icons grow in with the words.",
        demo: "shared-axis-icons",
      },
    ],
    props: [
      { name: "phrases", type: "(string | ReactNode[])[]", def: '["Make it simple", "Make it useful", "Make it yours"]', desc: "The phrases to swap; an array can mix words and icons" },
      { name: "interval", type: "number", def: "2500", desc: "Time a phrase rests, in ms" },
      { name: "motion", type: '"in" | "out"', def: '"in"', desc: "Which way the depth moves" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "line-by-line-slide",
    name: "Line by line slide",
    isNew: true,
    description:
      "A few lines of type that glide in from one side, one after another. Each line clears the way for the next.",
    controls: [
      { kind: "text", key: "text", label: "Lines", value: "Big words / in a few lines" },
      { kind: "seg", key: "from", label: "From", options: ["left", "right", "top", "bottom"], value: "left" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 400, step: 10, value: 120, suffix: "ms" },
      { kind: "range", key: "delay", label: "Delay", min: 0, max: 2000, step: 50, value: 0, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { LineByLineSlide } from "@/components/swash/line-by-line-slide"\n\n<LineByLineSlide text={"Big words\\nin a few lines"} />`,
    paragraphs: [
      "Each line is a block. It starts 48px to the side and fully clear, then slides home in 900ms on an ease-out, with 120ms between lines. The long glide and slow settle is what makes it read as type moving, not text popping.",
      "Set from to right, top or bottom to change the side, and write a slash in the playground to start a new line. Use the lines prop when you already have the lines. With reduced motion all lines show at once.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji sit in a line and slide with it.",
        demo: "line-slide-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Big words\\nin a few lines"', desc: "The words; \\n starts a new line" },
      { name: "lines", type: "string[]", def: "—", desc: "One line per item; wins over text" },
      { name: "from", type: '"left" | "right" | "top" | "bottom"', def: '"left"', desc: "The side each line comes from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first line, in ms" },
      { name: "stagger", type: "number", def: "120", desc: "Gap between two lines, in ms" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last line" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "depth-parallax-words",
    name: "Depth parallax words",
    isNew: true,
    description:
      "Words come forward in layers. Each one starts small, low and blurred, then settles to full size, so a sentence grows a sense of depth.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Words with depth and calm" },
      { kind: "seg", key: "from", label: "From", options: ["bottom", "top", "left", "right"], value: "bottom" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 300, step: 5, value: 70, suffix: "ms" },
      { kind: "range", key: "depth", label: "Depth", min: 0.7, max: 1, step: 0.01, value: 0.92, digits: 2 },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { DepthParallaxWords } from "@/components/swash/depth-parallax-words"\n\n<DepthParallaxWords text="Words with depth" className="text-4xl font-semibold" />`,
    paragraphs: [
      "Every word starts at 0.92 size, 18px below its place and at a 3px blur. It then moves 700ms to full size and focus, and each next word starts 70ms later, so the line arrives like a row of layers.",
      "Set from to top, left or right to change the drift, and depth to change how far back a word starts. Pass text as an array to put icons between words. With reduced motion the words sit still.",
    ],
    examples: [
      {
        title: "With icons",
        body: "Words and icons hold their own depth and settle together.",
        demo: "depth-icons",
      },
    ],
    props: [
      { name: "text", type: "string | ReactNode[]", def: '"Words with depth and calm"', desc: "The words; an array can mix words and icons" },
      { name: "from", type: '"bottom" | "top" | "left" | "right"', def: '"bottom"', desc: "The side each word drifts in from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first word, in ms" },
      { name: "stagger", type: "number", def: "70", desc: "Gap between two words, in ms" },
      { name: "depth", type: "number", def: "0.92", desc: "Start size of each word" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last word" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "per-word-crossfade",
    name: "Per word crossfade",
    isNew: true,
    description:
      "A calm fade, word by word. Each word drifts a few pixels while it clears, so a sentence arrives without a single sharp move.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Every word arrives with calm" },
      { kind: "seg", key: "from", label: "From", options: ["bottom", "top", "left", "right", "none"], value: "bottom" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 400, step: 5, value: 70, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { PerWordCrossfade } from "@/components/swash/per-word-crossfade"\n\n<PerWordCrossfade text="Every word arrives with calm" />`,
    paragraphs: [
      "Each word starts clear with an 8px offset and fades in over 700ms, and the next word starts 70ms later. The curve slows at the end, which gives the calm keynote feel.",
      "Set from to top, left or right for a different drift, or none for a pure fade. Pass text as an array to put icons between words. With reduced motion the full line shows at once.",
    ],
    examples: [
      {
        title: "With icons",
        body: "Icons fade in with their own word and the same drift.",
        demo: "crossfade-icons",
      },
    ],
    props: [
      { name: "text", type: "string | ReactNode[]", def: '"Every word arrives with calm"', desc: "The words; an array can mix words and icons" },
      { name: "from", type: '"bottom" | "top" | "left" | "right" | "none"', def: '"bottom"', desc: "The side each word drifts in from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first word, in ms" },
      { name: "stagger", type: "number", def: "70", desc: "Gap between two words, in ms" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last word" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "shimmer-sweep",
    name: "Shimmer sweep",
    isNew: true,
    description:
      "A whole line that glides in from one side while it comes out of a wide blur. One calm move, made for hero titles.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "A calm sweep across the line" },
      { kind: "seg", key: "from", label: "From", options: ["left", "right", "top", "bottom"], value: "left" },
      { kind: "range", key: "blur", label: "Blur", min: 0, max: 16, step: 1, value: 8, suffix: "px" },
      { kind: "range", key: "delay", label: "Delay", min: 0, max: 2000, step: 50, value: 0, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { ShimmerSweep } from "@/components/swash/shimmer-sweep"\n\n<ShimmerSweep text="A calm sweep" className="text-5xl font-semibold" />`,
    paragraphs: [
      "The line starts 22px to the side, at a 8px blur and clear, then takes 850ms to reach its place, sharp and solid, on an ease-out. The wide blur is what makes it read as a shimmer rather than a slide.",
      "Set from to right, top or bottom to change the side, and blur to change how soft the start is. Loop replays the sweep. With reduced motion the line shows at once.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "The whole line sweeps as one, emoji included.",
        demo: "shimmer-icons",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"A calm sweep across the line"', desc: "The line to sweep in" },
      { name: "from", type: '"left" | "right" | "top" | "bottom"', def: '"left"', desc: "The side the line comes from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the sweep, in ms" },
      { name: "blur", type: "number", def: "8", desc: "Start blur, in px" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the sweep" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "ransom-note",
    name: "Ransom note",
    isNew: true,
    description:
      "Cut-out letters, each on its own scrap of paper, in mixed fonts and angles. The pieces fly in and settle like a note made by hand.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Cut it out" },
      { kind: "seg", key: "animate", label: "Motion", options: ["assemble", "jitter", "none"], value: "assemble" },
      { kind: "range", key: "intensity", label: "Wild", min: 0, max: 1, step: 0.05, value: 0.6, digits: 2 },
      { kind: "range", key: "rotation", label: "Tilt", min: 0, max: 16, step: 1, value: 8, suffix: "°" },
      { kind: "range", key: "seed", label: "Seed", min: 1, max: 20, step: 1, value: 1 },
    ],
    usage: `import { RansomNote } from "@/components/swash/ransom-note"\n\n<RansomNote text="Cut it out" className="text-4xl" />`,
    paragraphs: [
      "Each letter is its own scrap: a paper colour from the palette, a font from the list, its own size, tilt and skew. A seeded random maker picks them, so the same text and seed always give the same note, and the page does not shift on render.",
      "With assemble the scraps fly in from up to 84px away, turn to their angle in 250ms and land. With jitter they wobble in place. Emoji join as their own scrap. Intensity sets how wild the paper is; with reduced motion the note is still.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji become their own scrap of paper.",
        demo: "ransom-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Ransom note"', desc: "The words to cut out" },
      { name: "animate", type: '"assemble" | "jitter" | "none"', def: '"assemble"', desc: "How the scraps move" },
      { name: "intensity", type: "number", def: "0.6", desc: "How wild the paper is, 0 to 1" },
      { name: "seed", type: "number", def: "1", desc: "Same seed and text give the same layout" },
      { name: "rotation", type: "number", def: "8", desc: "Max tilt of a scrap, in degrees" },
      { name: "stagger", type: "number", def: "0.03", desc: "Gap between scraps, in seconds" },
      { name: "fonts", type: "string[]", def: "six stacks", desc: "Font stacks for the letters" },
      { name: "palette", type: "string[]", def: "six colours", desc: "Paper colours for the scraps" },
    ],
  },
  {
    slug: "kinetic-text",
    name: "Kinetic text",
    isNew: true,
    description:
      "Letters that thicken under the pointer. The letter you touch goes heavy and gets an outline, and its neighbours follow in a wave.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Kinetic Text" },
      { kind: "seg", key: "direction", label: "Wave", options: ["both", "left", "right"], value: "both" },
      { kind: "range", key: "weight", label: "Weight", min: 100, max: 500, step: 100, value: 300 },
    ],
    usage: `import { KineticText } from "@/components/swash/kinetic-text"\n\n<KineticText text="Kinetic Text" className="text-6xl" />`,
    paragraphs: [
      "Every letter rests at 300. On hover the letter under the pointer goes to 900, gains a text stroke and a little inline padding, and its two neighbours step up to 600 and 400. All of it changes over 0.4s, so the weight rolls along the word like a wave.",
      "Set direction to left or right so the wave only spreads to that side. The letters stay selectable text and the full string is read once by a screen reader. Emoji count as one letter.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji thicken with the letters around them. Hover the line.",
        demo: "kinetic-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Kinetic Text"', desc: "The words to show" },
      { name: "direction", type: '"both" | "left" | "right"', def: '"both"', desc: "The side the weight wave spreads to" },
      { name: "weight", type: "number", def: "300", desc: "Resting weight of every letter" },
      { name: "maxWeight", type: "number", def: "900", desc: "Weight of the hovered letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for size and colour" },
    ],
  },
  {
    slug: "text-3d-flip",
    name: "3D flip",
    isNew: true,
    description:
      "Letters with two faces that turn in 3D on hover, one after another, then snap back so you can do it again.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Flip the letters" },
      { kind: "seg", key: "direction", label: "Axis", options: ["right", "left", "top", "bottom"], value: "right" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 150, step: 5, value: 50, suffix: "ms" },
    ],
    usage: `import { Text3DFlip } from "@/components/swash/text-3d-flip"\n\n<Text3DFlip text="Flip the letters" className="text-5xl" />`,
    paragraphs: [
      "Each letter is a box with two faces, a front and a back, both with the same letter. On hover the box turns a quarter turn around the chosen axis, so the front hides and the back shows, then the transform resets in the same frame so the next hover is a clean turn.",
      "direction picks the axis: right and left turn on Y, top and bottom turn on X. Stagger sets the gap between letters, 50ms by default. Emoji stay whole. Hover the block to play it.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji turn on their own axis with the rest of the line.",
        demo: "flip-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Flip the letters"', desc: "The words to flip" },
      { name: "direction", type: '"right" | "left" | "top" | "bottom"', def: '"right"', desc: "The axis each letter turns around" },
      { name: "stagger", type: "number", def: "50", desc: "Gap between two letters, in ms" },
      { name: "textClassName", type: "string", def: "—", desc: "Classes for the front face" },
      { name: "flipTextClassName", type: "string", def: "—", desc: "Classes for the back face" },
      { name: "className", type: "string", def: "—", desc: "Classes for the block" },
    ],
  },
  {
    slug: "morphing-text",
    name: "Morphing text",
    isNew: true,
    description:
      "Two lines of type that melt into each other. One blurs out while the next sharpens in, and a threshold filter keeps every edge crisp.",
    controls: [
      { kind: "text", key: "texts", label: "Texts", value: "Design, Motion, Magic" },
      { kind: "seg", key: "from", label: "Drift", options: ["none", "left", "right", "top", "bottom"], value: "none" },
      { kind: "range", key: "speed", label: "Speed", min: 0.3, max: 2, step: 0.1, value: 1, digits: 1 },
    ],
    usage: `import { MorphingText } from "@/components/swash/morphing-text"\n\n<MorphingText texts={["Design", "Motion", "Magic"]} />`,
    paragraphs: [
      "Two copies of the line sit on top of each other. A frame loop moves a fraction from 0 to 1 over 1.5s: the outgoing line blurs to 8px and fades, the incoming line comes from a blur and clears, and the pair holds for 0.5s before the next swap. The curve on the fade keeps the letters solid in the middle of the change.",
      "An SVG filter pushes the alpha through a hard threshold, so the soft blur edge becomes a clean cut and the letters read as type, not smoke. Set from to left, right, top or bottom to add a small drift to the swap; none keeps the original blur-only morph. With reduced motion the first line stays.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji melt with the letters and share the same threshold.",
        demo: "morph-emoji",
      },
    ],
    props: [
      { name: "texts", type: "string[]", def: '["Design", "Motion", "Magic"]', desc: "The lines to morph between" },
      { name: "from", type: '"none" | "left" | "right" | "top" | "bottom"', def: '"none"', desc: "An optional drift during the swap" },
      { name: "speed", type: "number", def: "1", desc: "Multiplier for the morph and hold times" },
      { name: "className", type: "string", def: "—", desc: "Classes for size and colour" },
    ],
  },
  {
    slug: "line-shadow-text",
    name: "Line shadow",
    isNew: true,
    description:
      "Type with a second copy behind it, cut into 45° stripes that slide across the letters.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Ship Fast" },
      { kind: "text", key: "shadowColor", label: "Colour", value: "#ff5c38" },
      { kind: "seg", key: "direction", label: "Travel", options: ["up", "down", "left", "right"], value: "up" },
    ],
    usage: `import { LineShadowText } from "@/components/swash/line-shadow-text"\n\n<LineShadowText shadowColor="#ff5c38">Ship Fast</LineShadowText>`,
    paragraphs: [
      "A pseudo element repeats the text from a data attribute, fills it with a 45° stripe gradient and clips it to the letters. The stripes are 0.06em apart, so they read as fine lines that keep the shape of every glyph, including emoji.",
      "The stripes travel for 15s on a linear loop and start again with no visible seam. Set direction to up, down, left or right to change the way they move; up is the original sweep. The shadow colour takes any CSS colour.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji get the same striped shadow, because the copy is text.",
        demo: "line-shadow-emoji",
      },
    ],
    props: [
      { name: "children", type: "string", def: "—", desc: "The words to show" },
      { name: "shadowColor", type: "string", def: '"black"', desc: "Colour of the striped shadow" },
      { name: "direction", type: '"up" | "down" | "left" | "right"', def: '"up"', desc: "The way the stripes travel" },
      { name: "as", type: "ElementType", def: '"span"', desc: "The element to render" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and slant" },
    ],
  },
  {
    slug: "comic-text",
    name: "Comic text",
    isNew: true,
    description:
      "A comic-book shout: heavy caps, a thick outline, a yellow halftone fill and a hard drop shadow.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Boom!" },
      { kind: "seg", key: "from", label: "From", options: ["center", "left", "right", "top", "bottom"], value: "center" },
      { kind: "range", key: "fontSize", label: "Size", min: 2, max: 7, step: 0.5, value: 4, digits: 1, suffix: "rem" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { ComicText } from "@/components/swash/comic-text"\n\n<ComicText text="Boom!" fontSize={4} />`,
    paragraphs: [
      "The letters use a comic face in caps, a black outline scaled from the type size, and two hard drop shadows. The fill is not a flat colour: a tiny red dot pattern is clipped to the letters, so the inside is a halftone like a printed page.",
      "The block pops in over 600ms from 0.8 scale and a −2° tilt, with a curve that overshoots a touch and settles. Set from to left, right, top or bottom to fly in from that side instead; center is the plain pop. With reduced motion the block is still.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji keep their own colours inside the comic block.",
        demo: "comic-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Boom!"', desc: "The words to shout" },
      { name: "from", type: '"center" | "left" | "right" | "top" | "bottom"', def: '"center"', desc: "The side the block pops in from" },
      { name: "fontSize", type: "number", def: "5", desc: "Type size in rem" },
      { name: "loop", type: "boolean", def: "false", desc: "Pop again every few seconds" },
      { name: "className", type: "string", def: "—", desc: "Classes for spacing and width" },
    ],
  },
  {
    slug: "top-down-letters",
    name: "Top down letters",
    isNew: true,
    description:
      "Letters step down from above one symbol at a time, like a staircase with no blur.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Top down letters" },
      { kind: "seg", key: "from", label: "From", options: ["top", "bottom", "left", "right"], value: "top" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 220, step: 2, value: 88, suffix: "ms" },
      { kind: "range", key: "delay", label: "Delay", min: 0, max: 2000, step: 50, value: 0, suffix: "ms" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
    ],
    usage: `import { TopDownLetters } from "@/components/swash/top-down-letters"\n\n<TopDownLetters text="Top down letters" className="text-5xl" />`,
    paragraphs: [
      "Each letter starts 46px above its place and clear, then drops home in 400ms on a strong ease-out, with 88ms between letters. There is no blur, so the staircase reads as weight and speed rather than softness.",
      "Set from to bottom, left or right and the letters come from that side instead. Emoji count as one letter. Loop replays the drop after the last letter, and reduced motion shows the full line.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Joined emoji stay in one piece as they drop.",
        demo: "topdown-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Top down letters"', desc: "The words to drop in" },
      { name: "from", type: '"top" | "bottom" | "left" | "right"', def: '"top"', desc: "The side each letter comes from" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the first letter, in ms" },
      { name: "stagger", type: "number", def: "88", desc: "Gap between two letters, in ms" },
      { name: "loop", type: "boolean", def: "false", desc: "Play again after the last letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for size, weight and colour" },
    ],
  },
  {
    slug: "text-repel",
    name: "Text repel",
    isNew: true,
    description:
      "Each letter sits on its own spring. Move the cursor near and the letters are pushed aside, then bounce back into place.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Move your cursor here" },
      { kind: "seg", key: "mode", label: "Mode", options: ["repel", "attract"], value: "repel" },
      { kind: "seg", key: "direction", label: "Axis", options: ["all", "left", "right", "top", "bottom"], value: "all" },
      { kind: "range", key: "radius", label: "Radius", min: 40, max: 320, step: 5, value: 120, suffix: "px" },
      { kind: "range", key: "strength", label: "Push", min: 0, max: 120, step: 1, value: 45, suffix: "px" },
      { kind: "range", key: "stiffness", label: "Spring", min: 60, max: 400, step: 10, value: 180 },
      { kind: "range", key: "damping", label: "Damping", min: 4, max: 40, step: 1, value: 14 },
    ],
    usage: `import { TextRepel } from "@/components/swash/text-repel"\n\n<TextRepel text="Move your cursor here" className="text-4xl font-bold" />`,
    paragraphs: [
      "A frame loop keeps one spring per letter. It measures the distance from the cursor to the middle of the letter, and inside the radius the push falls off with the square of that distance, so the nearest letter moves most and the edge of the field is soft. The spring then pulls the letter home, and a little overshoot gives the bounce.",
      "Each letter also turns up to 0.3° for every pixel it moves, so the line looks like a field of small bodies, not a block. Set mode to attract to pull the letters in, and direction to left, right, top or bottom to keep the move on one axis; all keeps the free push. Emoji count as one letter, and there is no motion with reduced motion.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji sit on their own spring and move with the letters.",
        demo: "repel-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Move your cursor here"', desc: "The words to show" },
      { name: "radius", type: "number", def: "120", desc: "Distance where a letter feels the cursor, in px" },
      { name: "strength", type: "number", def: "45", desc: "Largest move at the closest point, in px" },
      { name: "mode", type: '"repel" | "attract"', def: '"repel"', desc: "Push letters away or pull them in" },
      { name: "direction", type: '"all" | "left" | "right" | "top" | "bottom"', def: '"all"', desc: "The axis letters may move on" },
      { name: "stiffness", type: "number", def: "180", desc: "How hard the spring pulls" },
      { name: "damping", type: "number", def: "14", desc: "How fast it settles; lower is bouncier" },
      { name: "mass", type: "number", def: "0.4", desc: "Weight of a letter in the spring" },
      { name: "letterClassName", type: "string", def: "—", desc: "Classes for each letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for the block" },
    ],
  },
  {
    slug: "letter-cascade",
    name: "Letter cascade",
    isNew: true,
    description:
      "A split-flap cascade. On hover each letter tips back while a second face flips up from below to take its place.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Hover Me" },
      { kind: "seg", key: "direction", label: "Flip", options: ["up", "down", "left", "right"], value: "up" },
      { kind: "seg", key: "staggerFrom", label: "From", options: ["first", "center", "last"], value: "first" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 150, step: 5, value: 40, suffix: "ms" },
      { kind: "range", key: "stiffness", label: "Spring", min: 80, max: 400, step: 10, value: 220 },
      { kind: "range", key: "damping", label: "Damping", min: 6, max: 40, step: 1, value: 16 },
    ],
    usage: `import { LetterCascade } from "@/components/swash/letter-cascade"\n\n<LetterCascade text="Hover Me" className="text-4xl font-bold" />`,
    paragraphs: [
      "Each letter holds two faces inside a 500px perspective: a front, and a copy turned −90° below it. On hover the front turns to 90° with a small lift, a 4px blur and a fade, while the copy turns up to 0° from 0.8 scale. Both moves follow a real spring, sampled frame by frame, so you get the same overshoot as Motion.",
      "When the wave finishes both faces reset in one frame, so every hover looks the same. direction chooses the axis and side; from starts the wave at the first letter, the middle or the last. Emoji keep their own colour, and reduced motion leaves the line still.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji flip with the same split-flap move.",
        demo: "cascade-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Hover Me"', desc: "The words to flip" },
      { name: "direction", type: '"up" | "down" | "left" | "right"', def: '"up"', desc: "Which way each letter flips" },
      { name: "staggerFrom", type: '"first" | "last" | "center"', def: '"first"', desc: "Where the wave starts" },
      { name: "stagger", type: "number", def: "40", desc: "Gap between two letters, in ms" },
      { name: "stiffness", type: "number", def: "220", desc: "How hard the flip spring pulls" },
      { name: "damping", type: "number", def: "16", desc: "How fast it settles; lower is bouncier" },
      { name: "triggerOnClick", type: "boolean", def: "false", desc: "Wait for a click instead of a hover" },
      { name: "letterClassName", type: "string", def: "—", desc: "Classes for each letter" },
      { name: "className", type: "string", def: "—", desc: "Classes for the block" },
    ],
  },
  {
    slug: "pixel-reveal-text",
    name: "Pixel reveal text",
    isNew: true,
    description:
      "Letters that come out of a matrix of pixels. Each block has its own random moment, and the blocks that are just arriving glow at the edge.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Every detail, perfected." },
      { kind: "range", key: "fontSize", label: "Size", min: 20, max: 88, step: 2, value: 44, suffix: "px" },
      { kind: "range", key: "pixelSize", label: "Pixel", min: 2, max: 12, step: 1, value: 4, suffix: "px" },
      { kind: "range", key: "noiseStrength", label: "Noise", min: 0, max: 1, step: 0.05, value: 0.35, digits: 2 },
      { kind: "text", key: "edgeColor", label: "Edge", value: "#ffe9a8" },
    ],
    usage: `import { PixelRevealText } from "@/components/swash/pixel-reveal-text"\n\n<PixelRevealText text="Every detail, perfected." fontSize={44} pixelSize={4} edgeColor=\"#ffe9a8\" />`,
    paragraphs: [
      "The sentence is drawn once on a hidden canvas, then read back as a grid of blocks the size of pixelSize. A block shows when the scroll progress passes its own value: with no noise the blocks come in a clean diagonal sweep, and with more noise the order becomes random, so the type looks like it is forming out of static.",
      "Blocks close to the moving edge are drawn in edgeColor at full strength, which gives the lit contour that travels through the word. The rest fade in with the progress. The text stays in the page for screen readers, and the canvas is sharp on any screen because it is drawn at the device pixel ratio.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji are drawn into the mask, so they form as pixels with the letters.",
        demo: "pixel-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Every detail, perfected."', desc: "The words to reveal" },
      { name: "fontSize", type: "number", def: "44", desc: "Type size in px" },
      { name: "pixelSize", type: "number", def: "4", desc: "Size of one pixel block, in px" },
      { name: "noiseStrength", type: "number", def: "0.35", desc: "How random the matrix is, 0 to 1" },
      { name: "edgeColor", type: "string", def: '"#ffe9a8"', desc: "Colour of the moving edge" },
      { name: "color", type: "string", def: "theme", desc: "Base colour of the letters" },
      { name: "progress", type: "number", def: "—", desc: "Fixed reveal from 0 to 1; scroll drives it when left out" },
    ],
  },
  {
    slug: "scroll-manifesto",
    name: "Scroll manifesto",
    isNew: true,
    description:
      "A statement that holds still while you scroll. The words lift, sharpen and light up in reading order, so the line comes into focus one word at a time.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Ship the product only you can build." },
      { kind: "text", key: "highlight", label: "Lit words", value: "only you" },
      { kind: "range", key: "scrollLength", label: "Pin", min: 1.5, max: 5, step: 0.5, value: 2.5, digits: 1, suffix: "×" },
    ],
    usage: `import { ScrollManifesto } from "@/components/swash/scroll-manifesto"\n\n<ScrollManifesto text="Ship the product only you can build." highlight={["only you"]} />`,
    paragraphs: [
      "The block is as tall as scrollLength screens, and the sentence is pinned in the middle of it. As you scroll, each word gets its own slice of that progress: it starts at 15% opacity, 6px of blur and 14px low, then reaches full clarity in reading order. Because the pin holds the line in place, the page seems to stop while the words arrive.",
      "Pass highlight to keep a phrase in the brand colour. The whole sentence is one label for screen readers, and the words show at once when the reader prefers reduced motion.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji are words too, so they rise and sharpen in their turn.",
        demo: "manifesto-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Ship the product only you can build."', desc: "The statement" },
      { name: "highlight", type: "string[]", def: "[]", desc: "Phrases to light up" },
      { name: "scrollLength", type: "number", def: "2.5", desc: "How many screens the pin lasts" },
      { name: "className", type: "string", def: "—", desc: "Classes for the outer block" },
    ],
  },
  {
    slug: "scroll-text-reveal",
    name: "Scroll text reveal",
    isNew: true,
    description:
      "A paragraph that fills in as you scroll. Letters or words fade up in reading order, each with its own slice of the scroll.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Progressive reveal, driven by scroll progress." },
      { kind: "seg", key: "splitBy", label: "Split", options: ["character", "word"], value: "character" },
      { kind: "range", key: "revealRatio", label: "Finish", min: 0.4, max: 1, step: 0.05, value: 0.85, digits: 2 },
      { kind: "range", key: "inactiveOpacity", label: "Dim", min: 0, max: 0.5, step: 0.01, value: 0.18, digits: 2 },
    ],
    usage: `import { ScrollTextReveal } from "@/components/swash/scroll-text-reveal"\n\n<ScrollTextReveal text="Progressive reveal, driven by scroll." splitBy="character" />`,
    paragraphs: [
      "Each part gets a start and an end on the scroll curve. The first part starts at the top of the block and the last one finishes at the same point, so the whole line is solid by the time the block reaches the middle of the screen. Unrevealed parts rest at inactiveOpacity, 0.18, so the sentence is readable from the start.",
      "Set splitBy to word for a calmer fill, and revealRatio to finish earlier or later. It listens to the page and to any scroll box around it, and emoji count as one letter.",
    ],
    examples: [
      {
        title: "Word by word",
        body: "The same curve, on whole words.",
        demo: "scroll-reveal-words",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The paragraph" },
      { name: "splitBy", type: '"character" | "word"', def: '"character"', desc: "Split into letters or words" },
      { name: "inactiveOpacity", type: "number", def: "0.18", desc: "Opacity of an unreached part" },
      { name: "activeOpacity", type: "number", def: "1", desc: "Opacity of a reached part" },
      { name: "revealRatio", type: "number", def: "0.85", desc: "Part of the scroll where the fill ends" },
      { name: "as", type: "ElementType", def: '"p"', desc: "The element to render" },
    ],
  },
  {
    slug: "gooey-text-reveal",
    name: "Gooey text reveal",
    isNew: true,
    description:
      "A paragraph that comes out of a heavy blur, line by line. Each line sharpens after the one above it, so the text settles in reading order.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Great design is how every detail feels alive." },
      { kind: "seg", key: "mode", label: "Start", options: ["immediate", "scroll"], value: "immediate" },
      { kind: "seg", key: "from", label: "Drift", options: ["none", "top", "bottom", "left", "right"], value: "none" },
      { kind: "range", key: "blurAmount", label: "Blur", min: 0.1, max: 1, step: 0.05, value: 0.35, digits: 2, suffix: "em" },
      { kind: "range", key: "stagger", label: "Stagger", min: 0, max: 0.5, step: 0.01, value: 0.1, digits: 2, suffix: "s" },
    ],
    usage: `import { GooeyTextReveal } from "@/components/swash/gooey-text-reveal"\n\n<GooeyTextReveal text="Great design is how every detail feels alive." />`,
    paragraphs: [
      "The words are measured after layout, so each one knows which line it sits on. Then every line takes 1.5s to go from a 0.35em blur to sharp on a power-3 ease, and the next line starts 0.1s later. A line shares one start time, so it moves as a single band of type, not as loose words.",
      "Set mode to scroll and it waits until the block is 20% into the screen. from adds a small drift while the words sharpen; none keeps the plain blur. Emoji sit in a line and sharpen with it, and reduced motion shows the text at once.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji sit on a line and sharpen with the words around them.",
        demo: "gooey-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: "—", desc: "The paragraph" },
      { name: "mode", type: '"immediate" | "scroll"', def: '"immediate"', desc: "Play at once or on scroll" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the reveal, in seconds" },
      { name: "duration", type: "number", def: "1.5", desc: "Length of one line's reveal, in seconds" },
      { name: "stagger", type: "number", def: "0.1", desc: "Gap between lines, in seconds" },
      { name: "blurAmount", type: "number", def: "0.35", desc: "Start blur in em" },
      { name: "from", type: '"none" | "top" | "bottom" | "left" | "right"', def: '"none"', desc: "A small drift while the words sharpen" },
    ],
  },
  {
    slug: "flip-text",
    name: "Flip text",
    isNew: true,
    description:
      "Every letter is a small 3D box with two faces. The letter turns on one edge and the second face comes up to take its place, like a split-flap board.",
    controls: [
      { kind: "text", key: "text", label: "Text", value: "Flip text" },
      { kind: "seg", key: "direction", label: "Turn", options: ["down", "up", "left", "right"], value: "down" },
      { kind: "range", key: "duration", label: "Cycle", min: 1, max: 4, step: 0.1, value: 2.2, digits: 1, suffix: "s" },
      { kind: "bool", key: "loop", label: "Loop", value: true },
      { kind: "bool", key: "together", label: "Together", value: false },
    ],
    usage: `import { FlipText } from "@/components/swash/flip-text"\n\n<FlipText text="Flip text" className="text-5xl font-semibold" />`,
    paragraphs: [
      "Each letter keeps two faces, both the same character. The box turns a quarter turn in the first quarter of the cycle, so the front hides and the second face shows, then it holds there until the cycle ends. The start time of each letter follows a sine curve across the line, so the wave is slow at the start and fast at the end.",
      "direction chooses the edge the box turns on: down and up use X, left and right use Y. Set together to turn every letter at once. Emoji are one box each and turn with their own face.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Emoji turn in their own box and keep their colours.",
        demo: "flip-text-emoji",
      },
    ],
    props: [
      { name: "text", type: "string", def: '"Flip text"', desc: "The words to flip" },
      { name: "direction", type: '"down" | "up" | "left" | "right"', def: '"down"', desc: "Which edge each letter turns on" },
      { name: "duration", type: "number", def: "2.2", desc: "Length of one cycle, in seconds" },
      { name: "delay", type: "number", def: "0", desc: "Wait before the cycle starts, in seconds" },
      { name: "loop", type: "boolean", def: "true", desc: "Repeat for ever" },
      { name: "together", type: "boolean", def: "false", desc: "Turn every letter at once" },
      { name: "separator", type: "string", def: '" "', desc: "Text used to split the line into words" },
    ],
  },
  {
    slug: "words-preloader",
    name: "Words preloader",
    isNew: true,
    description:
      "A cover with one word at a time, in a new language every moment. Then the sheet lifts away and curls up, and the page under it is ready.",
    controls: [
      { kind: "text", key: "words", label: "Words", value: "Hello, bonjour, Ciao, Olà, Hallå" },
      { kind: "range", key: "duration", label: "Hold", min: 1200, max: 6000, step: 100, value: 2000, suffix: "ms" },
    ],
    usage: `import { WordsPreloader } from "@/components/swash/words-preloader"\n\n<WordsPreloader duration={2000}>\n  <YourPage />\n</WordsPreloader>`,
    paragraphs: [
      "The first word holds for one second, then each next word comes every 150ms, and the word itself fades up over one second to 75% opacity. When the hold ends the sheet rises to −100% in 0.8s after a 0.2s pause, on a sharp in-out curve, and in the same move the curved bottom of the sheet flattens into a straight edge.",
      "The cover is removed as soon as the lift ends, so the page under it is live. Put your own content in children. Words can hold emoji, and the cover still shows and lifts with reduced motion.",
    ],
    examples: [
      {
        title: "With emoji",
        body: "Words with emoji in the mix.",
        demo: "preloader-emoji",
      },
    ],
    props: [
      { name: "words", type: "string[]", def: "eight languages", desc: "The words shown one by one" },
      { name: "duration", type: "number", def: "2000", desc: "How long the cover stays, in ms" },
      { name: "children", type: "ReactNode", def: "—", desc: "Content shown under the cover" },
      { name: "className", type: "string", def: "—", desc: "Classes for the outer block" },
    ],
  },
];

export function getDoc(slug: string) {
  return ALL_DOCS.find((doc) => doc.slug === slug);
}
