import Link from "next/link";
import { Logo } from "@/components/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Text effects", href: "/docs/components/wobble" },
      { label: "Docs", href: "/docs" },
      { label: "Pricing", href: "/#pricing" },
    ],
  },
  {
    title: "Docs",
    links: [
      { label: "Introduction", href: "/docs" },
      { label: "Installation", href: "/docs/installation" },
      { label: "Changelog", href: "/docs/changelog" },
    ],
  },
  {
    title: "Effects",
    links: [
      { label: "Wobble", href: "/docs/components/wobble" },
      { label: "Blue Print", href: "/docs/components/blueprint" },
      { label: "Type Writer", href: "/docs/components/typewriter" },
      { label: "Swarm", href: "/docs/components/swarm" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-chrome">
      <div className="mx-auto grid w-full max-w-[1120px] grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-8 px-6 pt-12 pb-10">
        <div>
          <Link href="/" aria-label="swash home" className="flex items-center gap-2.5">
            <Logo className="h-[22px] w-auto text-foreground" />
            <span className="text-[15px] font-semibold tracking-[-0.02em]">swash</span>
          </Link>
          <p className="mt-3.5 max-w-[26ch] text-[13.5px] leading-relaxed text-muted-foreground">
            Twenty-six text effects for React, copied into your project and yours to change.
          </p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title}>
            <h2 className="text-[13px] font-medium">{column.title}</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13.5px] text-muted-foreground">
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mx-auto flex w-full max-w-[1120px] flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-10 text-[12.5px] text-muted-foreground">
        <span>© 2026 swash</span>
        <span>Twenty-six effects. No dependencies.</span>
      </div>
    </footer>
  );
}
