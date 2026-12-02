import Link from "next/link";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";

const NAV = [
  { href: "/docs/components/wobble", label: "Text effects" },
  { href: "/docs", label: "Docs" },
  { href: "/#collection", label: "Collection" },
  { href: "/#pricing", label: "Pricing" },
];

export function SiteHeader() {
  return (
    <header className="relative z-20 shrink-0">
      <div className="mx-auto grid h-16 w-full max-w-[1120px] grid-cols-[1fr_auto] items-center gap-2 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
        <Link
          href="/"
          aria-label="swash home"
          className="flex items-center gap-2.5 justify-self-start rounded-md focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Logo className="h-[22px] w-auto text-foreground" />
          <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap">swash</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex h-8 items-center rounded-[10px] px-3 text-sm font-medium text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 justify-self-end">
          <ThemeToggle />
          <Link
            href="/#pricing"
            className="inline-flex h-9 items-center rounded-[10px] bg-primary px-3.5 text-sm font-medium whitespace-nowrap text-primary-foreground transition-[filter] hover:brightness-110 active:translate-y-px"
          >
            Get swash
          </Link>
        </div>
      </div>
    </header>
  );
}
