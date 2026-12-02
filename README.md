# swash

Forty-eight text effects for React. This repo holds the marketing site and the docs: landing page, docs shell (top bar, sidebar, on-this-page rail) and a page for every effect.

The effects: Wobble, Blue Print, Blur Reveal, Resolve, Roll Reveal, Type Writer, Shape Shift, Heat Morph, Swarm, Gravity, Liquid, Lens text, Weight Wave, Goo Morph, Read Along, Kinetic Build, Text Reveal, Text Morph, Signature, Annotated Text, Echo Text, Fold Text, Stroke Text, Warp Text, Tech Text, Stagger From Edges, Stagger From Center, Shared Axis Z, Line By Line Slide, Depth Parallax Words, Per Word Crossfade, Shimmer Sweep, Ransom Note, Kinetic Text, 3D Flip, Morphing Text, Line Shadow, Comic Text, Top Down Letters, Text Repel, Letter Cascade, Pixel Reveal Text, Scroll Manifesto, Scroll Text Reveal, Gooey Text Reveal, Flip Text and Words Preloader.

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build
```

## Layout

- `apps/docs/app` — routes: `/`, `/docs`, `/docs/installation`, `/docs/changelog`, `/docs/components/[slug]`
- `apps/docs/components/text` — the forty-eight effects
- `apps/docs/components` — header, footer, docs shell, playground, code blocks
- `apps/docs/lib/registry.ts` — effect copy, controls and props
- `apps/docs/app/globals.css` — Tailwind v4 theme, fonts and keyframes
- `apps/docs/public/fonts` — Goeist Sans, Mono and Serif

Every style is a Tailwind utility class. `globals.css` holds only the theme tokens, the font faces and the keyframes the effects animate with.

The Shape Shift stack uses Bodoni Moda, Press Start 2P, Pacifico, Bebas Neue and UnifrakturMaguntia through `next/font`.
