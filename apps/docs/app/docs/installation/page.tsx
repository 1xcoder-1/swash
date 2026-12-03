import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock, CopyButton } from "@/components/code";
import { Toc } from "@/components/toc";

export const metadata: Metadata = {
  title: "Installation",
  description: "Add swash to a Next.js app in about two minutes.",
};

const TOC = [
  { id: "before", label: "Before you start" },
  { id: "license", label: "Get a license" },
  { id: "registry", label: "Connect the registry" },
  { id: "install", label: "Install an effect" },
  { id: "use", label: "Use it" },
  { id: "trouble", label: "Troubleshooting" },
];

const ENV = `# .env.local
SWASH_TOKEN=your-token-from-the-receipt`;

const COMPONENTS_JSON = `{
  "registries": {
    "@swash": {
      "url": "https://swash.dev/r/{name}.json",
      "headers": {
        "Authorization": "Bearer \${SWASH_TOKEN}"
      }
    }
  }
}`;

const ADD = `pnpm dlx shadcn@latest add @swash/wobble`;

const USE = `import { Wobble } from "@/components/swash/wobble"

export function Hero() {
  return <Wobble text="swash" as="h1" className="h-56 w-full" />
}`;

const h2 = "mt-11 mb-3.5 flex scroll-mt-20 items-center gap-2 text-xl font-medium tracking-[-0.02em]";
const p = "my-3 text-[14.5px] leading-[1.7] text-pretty text-foreground/78";
const card = "mt-3 overflow-hidden rounded-[14px] bg-background shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent),var(--shadow-soft)]";
const bar = "flex items-center justify-between gap-2 border-b border-foreground/7 p-2";
const codeArea = "overflow-auto bg-foreground/[0.025] px-4.5 py-4 font-mono text-[12.5px] leading-7 text-foreground/80";

export default function Installation() {
  return (
    <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-12 px-5 pt-6 pb-24 xl:grid-cols-[minmax(0,1fr)_220px] xl:px-10 xl:pt-8">
      <article className="min-w-0 max-w-[780px]">
        <div className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Link href="/docs" className="hover:text-foreground">
            Docs
          </Link>
          <svg viewBox="0 0 12 12" fill="none" aria-hidden="true" className="size-3 opacity-50">
            <path d="M4.5 2.5 8 6l-3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <span>Installation</span>
        </div>

        <div className="mt-4.5 flex items-start justify-between gap-4">
          <h1 className="text-[clamp(1.9rem,1.4rem+1.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.035em]">Installation</h1>
          <CopyButton value={ADD} label="Copy page" variant="page" />
        </div>

        <p className="mt-3 text-[15.5px] leading-relaxed text-pretty text-muted-foreground">
          Add swash to a Next.js app in about two minutes. The registry serves the source, so every file lands in your
          project and stays yours.
        </p>

        <h2 className={h2} id="before">
          Before you start
        </h2>
        <p className={p}>
          You need a React project with shadcn/ui and Tailwind CSS v4 set up. Next.js is the easiest place to start, but
          any React framework works.
        </p>

        <h2 className={h2} id="license">
          Get a license
        </h2>
        <p className={p}>
          One payment gives you lifetime access to the registry. Your token arrives in the receipt email, and you can
          fetch it again at any time from the activation page.
        </p>

        <h2 className={h2} id="registry">
          Connect the registry
        </h2>
        <p className={p}>
          Add your token to <code className="rounded-[5px] bg-foreground/6 px-1.5 py-px font-mono text-[0.88em]">.env.local</code>.
          Keep this file out of version control.
        </p>
        <div className={card}>
          <div className={bar}>
            <span className="px-1.5 text-xs text-muted-foreground">.env.local</span>
            <CopyButton value={ENV} label="Copy" />
          </div>
          <div className={codeArea}>
            <CodeBlock code={ENV} />
          </div>
        </div>

        <p className={p}>
          Then point{" "}
          <code className="rounded-[5px] bg-foreground/6 px-1.5 py-px font-mono text-[0.88em]">components.json</code> at
          the{" "}
          <code className="rounded-[5px] bg-foreground/6 px-1.5 py-px font-mono text-[0.88em]">@swash</code> registry.
        </p>
        <div className={card}>
          <div className={bar}>
            <span className="px-1.5 text-xs text-muted-foreground">components.json</span>
            <CopyButton value={COMPONENTS_JSON} label="Copy" />
          </div>
          <div className={codeArea}>
            <CodeBlock code={COMPONENTS_JSON} />
          </div>
        </div>

        <h2 className={h2} id="install">
          Install an effect
        </h2>
        <p className={p}>Add one effect by name. Only the files it needs are written.</p>
        <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto rounded-[10px] bg-foreground/3 px-3 py-2.5 font-mono text-[12.5px] shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]">
          <span className="select-none text-muted-foreground">$</span>
          <code className="flex-1 whitespace-nowrap">{ADD}</code>
          <CopyButton value={ADD} label="Copy" />
        </div>

        <h2 className={h2} id="use">
          Use it
        </h2>
        <p className={p}>
          Import it from where it landed and give it a box. Every effect fills the space it is given and takes your own
          classes.
        </p>
        <div className={card}>
          <div className={bar}>
            <span className="px-1.5 text-xs text-muted-foreground">app/page.tsx</span>
            <CopyButton value={USE} label="Copy" />
          </div>
          <div className={codeArea}>
            <CodeBlock code={USE} />
          </div>
        </div>

        <h2 className={h2} id="trouble">
          Troubleshooting
        </h2>
        <ul className="my-3 list-disc pl-5 text-[14.5px] leading-[1.7] text-foreground/78">
          <li className="my-1">
            <b className="font-medium text-foreground">401 from the registry.</b> The token is missing or has a stray
            space. Check <code className="rounded-[5px] bg-foreground/6 px-1.5 py-px font-mono text-[0.88em]">.env.local</code>{" "}
            and restart the dev server.
          </li>
          <li className="my-1">
            <b className="font-medium text-foreground">Nothing renders.</b> Most effects need a height. Add{" "}
            <code className="rounded-[5px] bg-foreground/6 px-1.5 py-px font-mono text-[0.88em]">className=&quot;h-72&quot;</code>{" "}
            or place them in a sized parent.
          </li>
          <li className="my-1">
            <b className="font-medium text-foreground">Styles look off.</b> Confirm Tailwind CSS v4 and the shadcn theme
            tokens are in your global stylesheet.
          </li>
        </ul>
      </article>

      <Toc items={TOC} />
    </div>
  );
}
