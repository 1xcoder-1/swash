import type { Metadata } from "next";
import Link from "next/link";
import { CopyButton } from "@/components/code";
import { Toc } from "@/components/toc";

export const metadata: Metadata = {
  title: "Introduction",
  description:
    "swash is a set of forty-eight text effects for React. Copy the source into your project, own every line, and keep the motion calm.",
};

const TOC = [
  { id: "the-library", label: "The library" },
  { id: "your-codebase", label: "Your codebase" },
  { id: "getting-set-up", label: "Getting set up" },
  { id: "why-swash", label: "Why swash" },
  { id: "start", label: "Start with an effect" },
];

const h2 = "mt-11 mb-3.5 flex scroll-mt-20 items-center gap-2 text-xl font-medium tracking-[-0.02em]";
const h3 = "mt-7 mb-2.5 scroll-mt-20 text-[15.5px] font-semibold tracking-[-0.01em]";
const p = "my-3 text-[14.5px] leading-[1.7] text-pretty text-foreground/78";

export default function Introduction() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-12 px-5 pt-6 pb-24 xl:grid-cols-[minmax(0,1fr)_220px] xl:px-10 xl:pt-8">
      <article className="min-w-0 max-w-[780px]">
        <div className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <span>Docs</span>
        </div>

        <div className="mt-4.5 flex items-start justify-between gap-4">
          <h1 className="text-[clamp(1.9rem,1.4rem+1.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.035em]">Introduction</h1>
          <CopyButton
            value="swash is a set of forty-eight text effects for React. Copy the source into your project, own every line, and keep the motion calm."
            label="Copy page"
            variant="page"
          />
        </div>

        <p className="mt-3 text-[15.5px] leading-relaxed text-pretty text-muted-foreground">
          swash is a set of forty-eight text effects for React. Copy the source into your project, own every line, and
          keep the motion calm.
        </p>

        <h2 className={h2} id="the-library">
          The library
        </h2>
        <p className={p}>One collection, installed from one private registry with the shadcn CLI.</p>

        <div className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-3">
          <Link
            href="/docs/components/wobble"
            className="flex flex-col gap-1.5 rounded-xl bg-foreground/[0.025] p-4 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-colors hover:bg-foreground/[0.045]"
          >
            <div className="flex items-center gap-2">
              <b className="text-sm font-medium">Text effects</b>
              <span className="rounded-md bg-brand/10 px-1.5 py-px text-[10.5px] font-medium text-brand">New</span>
            </div>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Twenty-six ways to bring type to life, from a WebGL wobble to dots that fly together.
            </p>
          </Link>
          <Link
            href="/docs/installation"
            className="flex flex-col gap-1.5 rounded-xl bg-foreground/[0.025] p-4 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-colors hover:bg-foreground/[0.045]"
          >
            <b className="text-sm font-medium">Installation</b>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">
              Connect the registry and add your first effect in about two minutes.
            </p>
          </Link>
          <Link
            href="/docs/changelog"
            className="flex flex-col gap-1.5 rounded-xl bg-foreground/[0.025] p-4 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)] transition-colors hover:bg-foreground/[0.045]"
          >
            <b className="text-sm font-medium">Changelog</b>
            <p className="text-[12.5px] leading-relaxed text-muted-foreground">Every effect added, newest first.</p>
          </Link>
        </div>

        <h3 className={h3} id="your-codebase">
          Your codebase
        </h3>
        <p className={p}>Nothing is hidden in node_modules. Read the code, change it, and ship it as your own.</p>

        <h2 className={h2} id="getting-set-up">
          Getting set up
        </h2>
        <ol className="my-4 flex list-none flex-col gap-3.5 [counter-reset:step]">
          {[
            ["Get a license.", "One payment for lifetime access to the registry."],
            ["Connect the registry.", "Add your key to .env.local and point components.json at @swash."],
            ["Install what you need.", "Run shadcn add @swash/wobble, or let your coding agent run it for you."],
          ].map(([title, body]) => (
            <li
              key={title}
              className="relative pl-8.5 text-sm leading-relaxed text-foreground/78 [counter-increment:step] before:absolute before:top-0 before:left-0 before:flex before:size-5.5 before:items-center before:justify-center before:rounded-[7px] before:bg-foreground/6 before:font-mono before:text-[11px] before:text-muted-foreground before:content-[counter(step)]"
            >
              <b className="font-medium text-foreground">{title}</b> {body}
            </li>
          ))}
        </ol>

        <h2 className={h2} id="why-swash">
          Why swash
        </h2>
        <p className={p}>
          The details are already done: easing, stagger, focus states and dark mode, tuned together so one effect never
          looks out of place next to another.
        </p>
        <p className={p}>
          It stays light. Each effect installs only what it uses, written in strict TypeScript and Tailwind CSS v4.
        </p>

        <h3 className={h3} id="start">
          Start with an effect
        </h3>
        <p className={p}>
          It takes about two minutes to add the first one. The installation page has the exact commands.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href="/docs/installation"
            className="inline-flex h-10 items-center rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[filter] hover:brightness-110"
          >
            Install swash
          </Link>
          <Link
            href="/docs/components/wobble"
            className="inline-flex h-10 items-center rounded-[10px] border border-border bg-background/70 px-5 text-[15px] font-medium hover:bg-background"
          >
            Next: Wobble
          </Link>
        </div>
      </article>

      <Toc items={TOC} />
    </div>
  );
}
