import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Demo } from "@/components/demos";
import { ALL_DOCS } from "@/lib/registry";

const TILES = ["wobble", "typewriter", "swarm", "blueprint", "roll-reveal", "shapeshift", "heat-morph", "resolve"];

const FAQ = [
  {
    q: "What do I get?",
    a: "The source for all forty-eight text effects, as React and Tailwind files you copy into your own project.",
  },
  {
    q: "Is it a subscription?",
    a: "No. One payment, lifetime access, and every update to the collection is included.",
  },
  {
    q: "How do I install it?",
    a: "Add your token to .env.local, point components.json at the @swash registry, then add an effect by name. The installation page walks through it.",
  },
  {
    q: "Can I use it for client and commercial work?",
    a: "Yes. One license per developer covers unlimited projects, including client work you are paid for.",
  },
  {
    q: "What do I need to use it?",
    a: "A React project set up with shadcn/ui and Tailwind CSS v4. Next.js is the easiest place to start.",
  },
];

function HeroTile({ slug }: { slug: string }) {
  return (
    <div className="flex h-full min-h-[150px] flex-col rounded-[14px] bg-foreground/5 p-1 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent)]">
      <div className="flex h-8 items-center justify-between px-2 font-mono text-[12px] text-muted-foreground">
        <span className="flex items-center gap-2">
          <i className="block size-3 rounded-[3px] bg-foreground/20" />
          {slug}
        </span>
        <Link href={`/docs/components/${slug}`} className="text-[11.5px] opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100">
          docs
        </Link>
      </div>
      <div className="relative flex flex-1 items-center justify-center overflow-hidden rounded-[10px] bg-background p-3.5 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_6%,transparent)]">
        <div className="flex w-[192%] scale-[0.52] justify-center">
          <Demo slug={slug} />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <main className="flex-1">
        <section aria-labelledby="hero-title" className="relative isolate flex h-svh max-h-[1000px] min-h-[760px] flex-col overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] opacity-70">
            <div className="absolute inset-0 animate-drift bg-[radial-gradient(60%_80%_at_50%_0%,color-mix(in_oklab,var(--brand)_18%,transparent),transparent_70%),radial-gradient(40%_60%_at_20%_10%,color-mix(in_oklab,#f2639c_16%,transparent),transparent_70%),radial-gradient(45%_65%_at_82%_4%,color-mix(in_oklab,#7c3aed_14%,transparent),transparent_72%)] blur-[6px]" />
            <div className="absolute inset-0 bg-[radial-gradient(rgb(0_0_0/0.16)_1px,transparent_1px)] bg-[length:3px_3px] opacity-35 [mask-image:radial-gradient(70%_80%_at_50%_0%,#000_20%,transparent_75%)]" />
          </div>

          <SiteHeader />

          <div className="relative z-10 shrink-0 px-4 pt-8 text-center sm:px-6 sm:pt-12">
            <h1
              id="hero-title"
              className="font-serif text-[clamp(2.6rem,1.5rem+3.8vw,4.5rem)] leading-none font-normal tracking-[-0.025em] [font-kerning:normal]"
            >
              Calm text
              <br />
              crafted by hand
            </h1>
            <p className="mx-auto mt-4 max-w-[44ch] text-[17px] leading-[1.55] tracking-[-0.005em] text-pretty text-muted-foreground">
              Twenty-six text effects for React, copied into your project and yours to change.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
              <Link
                href="#pricing"
                className="inline-flex h-10 items-center rounded-[10px] bg-primary px-5 text-[15px] font-medium tracking-[-0.01em] text-primary-foreground transition-[filter] hover:brightness-110 active:translate-y-px"
              >
                Get swash
              </Link>
              <Link
                href="/docs/components/wobble"
                className="inline-flex h-10 items-center rounded-[10px] border border-border bg-background/70 px-5 text-[15px] font-medium tracking-[-0.01em] backdrop-blur-sm hover:bg-background"
              >
                Browse effects
              </Link>
            </div>
          </div>

          <div className="relative mx-auto mt-8 min-h-0 w-full max-w-[1640px] flex-1 overflow-hidden [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]">
            <div className="grid grid-cols-2 gap-3.5 px-4 pb-10 [transform:rotate(-1.2deg)_scale(1.02)] sm:px-6 lg:grid-cols-4 lg:gap-4.5">
              {TILES.map((slug, i) => (
                <div key={slug} className={`group ${i % 2 === 1 ? "mt-6" : ""}`}>
                  <HeroTile slug={slug} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="collection" className="mx-auto w-full max-w-[1120px] px-6 py-22">
          <div className="max-w-[640px]">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">The collection</p>
            <h2 className="mt-3 text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em]">
              Twenty-six ways to bring type to life
            </h2>
            <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
              Each effect is one component, written in strict TypeScript and Tailwind CSS v4. Pick a name, open its
              docs, and copy the code.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            {ALL_DOCS.map((doc) => (
              <Link
                key={doc.slug}
                href={`/docs/components/${doc.slug}`}
                className="group flex flex-col rounded-2xl bg-foreground/3 p-5 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_7%,transparent),var(--shadow-soft)] transition-colors hover:bg-foreground/5"
              >
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{doc.name}</h3>
                  {doc.isNew ? (
                    <span className="rounded-md bg-brand/10 px-1.5 py-px text-[10.5px] font-medium text-brand">New</span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted-foreground">{doc.description}</p>
                <span className="mt-3.5 inline-flex items-center gap-1.5 text-[13px] text-muted-foreground transition-colors group-hover:text-foreground">
                  Open docs →
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section id="pricing" className="mx-auto w-full max-w-[1120px] px-6 py-22">
          <div className="max-w-[640px]">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">Pricing</p>
            <h2 className="mt-3 text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em]">
              Pay once, keep it all
            </h2>
            <p className="mt-3 text-base leading-relaxed text-pretty text-muted-foreground">
              One payment, every update included, and use in as many projects as you like.
            </p>
          </div>

          <div className="mt-9 max-w-[380px]">
            <div className="flex flex-col rounded-[18px] bg-foreground/4 p-6 shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_14%,transparent),var(--shadow-card)]">
              <div className="flex items-center justify-between">
                <h3 className="text-[15px] font-semibold">Text effects</h3>
                <span className="rounded-md bg-brand/10 px-1.5 py-px text-[10.5px] font-medium text-brand">Best value</span>
              </div>
              <div className="mt-3.5 text-[34px] leading-none font-medium tracking-[-0.03em]">
                $119 <small className="text-[13px] font-normal tracking-normal text-muted-foreground">one-time payment</small>
              </div>
              <ul className="mt-4.5 flex flex-col gap-2.5 text-[13.5px] text-muted-foreground">
                {[
                  "All forty-eight text effects, in React and Tailwind",
                  "Every effect added later",
                  "Install with the shadcn CLI",
                  "Light and dark, accessible by default",
                ].map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="mt-0.5 size-3.5 shrink-0 rounded bg-foreground/8 shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_8%,transparent)]" />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link
                href="/docs/installation"
                className="mt-5.5 inline-flex h-10 items-center justify-center rounded-[10px] bg-primary px-5 text-[15px] font-medium text-primary-foreground transition-[filter] hover:brightness-110"
              >
                Get swash
              </Link>
            </div>
          </div>

          <p className="mt-5 max-w-[70ch] text-[12.5px] leading-relaxed text-muted-foreground">
            One license per developer. Prices are in US dollars. All sales are final; if something you paid for does
            not work and we cannot fix it, we refund it.
          </p>
        </section>

        <section id="faq" className="mx-auto w-full max-w-[1120px] px-6 py-22">
          <div className="max-w-[640px]">
            <p className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">Questions</p>
            <h2 className="mt-3 text-[clamp(1.75rem,1.2rem+1.6vw,2.5rem)] leading-[1.1] font-medium tracking-[-0.03em]">
              Anything else?
            </h2>
          </div>

          <div className="mt-8 max-w-[760px] border-t border-border">
            {FAQ.map((item) => (
              <details key={item.q} className="group border-b border-border">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-0.5 py-4.5 text-[15px] font-medium [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="font-mono text-base text-muted-foreground transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[70ch] px-0.5 pb-5 text-sm leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
