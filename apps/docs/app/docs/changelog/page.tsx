import type { Metadata } from "next";
import Link from "next/link";
import { Toc } from "@/components/toc";

export const metadata: Metadata = {
  title: "Changelog",
  description: "Every text effect added to swash.",
};

const TOC = [
  { id: "v1-3", label: "1.3 — Morph and heat" },
  { id: "v1-2", label: "1.2 — Reveals" },
  { id: "v1-1", label: "1.1 — Wobble" },
  { id: "v1-0", label: "1.0 — Launch" },
];

const ENTRIES = [
  {
    id: "v1-3",
    version: "1.3",
    date: "December 2026",
    items: [
      { name: "Heat Morph", body: "Words seen through a thermal camera." },
      { name: "Swarm", body: "Dots that fly together into words and icons." },
    ],
  },
  {
    id: "v1-2",
    version: "1.2",
    date: "November 2026",
    items: [
      { name: "Resolve", body: "A focus front that moves through a passage word by word." },
      { name: "Blue Print", body: "Metric guides, anchor points and an outline that draws itself." },
      { name: "Blur Reveal", body: "Each word pulls into focus out of a soft blur." },
      { name: "Roll Reveal", body: "Each word rolls up into place through an invisible line." },
    ],
  },
  {
    id: "v1-1",
    version: "1.1",
    date: "October 2026",
    items: [
      { name: "Wobble", body: "A WebGL2 shader that bends big type like jelly." },
      { name: "Shape Shift", body: "Every letter flickers through a stack of typefaces." },
    ],
  },
  {
    id: "v1-0",
    version: "1.0",
    date: "September 2026",
    items: [{ name: "Type Writer", body: "Text typed out a key at a time, with a caret." }],
  },
];

export default function Changelog() {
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
          <span>Changelog</span>
        </div>

        <h1 className="mt-4.5 text-[clamp(1.9rem,1.4rem+1.4vw,2.4rem)] leading-[1.1] font-medium tracking-[-0.035em]">Changelog</h1>
        <p className="mt-3 text-[15.5px] leading-relaxed text-pretty text-muted-foreground">
          Every text effect added to swash. Updates are included with your license.
        </p>

        {ENTRIES.map((entry) => (
          <section key={entry.id}>
            <h2 id={entry.id} className="mt-11 mb-3.5 flex scroll-mt-20 items-center gap-2.5 text-xl font-medium tracking-[-0.02em]">
              {entry.version}
              <span className="text-[12.5px] font-normal text-muted-foreground">{entry.date}</span>
            </h2>
            <ul className="my-3 list-disc pl-5 text-[14.5px] leading-[1.7] text-foreground/78">
              {entry.items.map((item) => (
                <li key={item.name} className="my-1">
                  <b className="font-medium text-foreground">{item.name}</b> — {item.body}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>

      <Toc items={TOC} />
    </div>
  );
}
